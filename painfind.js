/* Pain finder (v115): for when you can't tell what hurts, what kind of pain it is, or what to do about it.
   One question per screen, big buttons, every step skippable. Safety check first. Then where (tap a list, or do a
   slow body scan), what it feels like (plain words with examples), what set it off, and how bad. It names the most
   likely kind, says why, and gives 3 to 5 small things to try in order. It remembers what helped last time and asks
   "did it help?" later on the Today screen. No timers. Saved on this phone only. Not medical advice. */
window.NMPainFind = function (H) {
"use strict";
const { $, $$, esc, save, toast, isoOff } = H;
const S = () => H.S();
const log = () => (S().pf ||= []);
const PF_MAX = 300;

// ---- Body regions: [key, label, scan prompt] ----
const REG = [
  ["head", "Head", "Top, sides, back of your head. Behind your eyes."],
  ["face", "Face, jaw, or teeth", "Jaw hinge by your ears. Teeth. Cheeks. Are your teeth pressed together?"],
  ["neck", "Neck", "Front and back of your neck. Turn it a little, slowly."],
  ["shoulders", "Shoulders", "Are they up by your ears? Let them drop and notice what changes."],
  ["arms", "Arms or hands", "Upper arms, elbows, wrists, fingers. Any tingling or numb spots?"],
  ["chest", "Chest or ribs", "Front of your chest and around your ribs. Is breathing comfortable?"],
  ["belly", "Belly", "Upper and lower belly. Full, crampy, gassy, or tight?"],
  ["upback", "Upper or mid back", "Between and below your shoulder blades. Around your bra line or ribs in back."],
  ["lowback", "Low back", "Above your belt line. Notice it while you sit, then shift your weight."],
  ["hips", "Hips or butt", "Hip joints, the sides of your hips, where you sit."],
  ["legs", "Legs or knees", "Thighs, knees, shins, calves. Tight, heavy, jumpy, or achy?"],
  ["feet", "Feet or ankles", "Soles, toes, ankles. Burning, cold, numb, or sore?"],
  ["skin", "All over, or my skin", "Is your skin sensitive to clothes or touch? Does everything ache a little?"],
];
const RL = Object.fromEntries(REG.map((r) => [r[0], r[1]]));
const RS = { head: "head", face: "jaw or face", neck: "neck", shoulders: "shoulders", arms: "arms or hands", chest: "chest", belly: "belly", upback: "upper back", lowback: "low back", hips: "hips", legs: "legs", feet: "feet", skin: "skin" };
const FS = { ache: "achy", tight: "tight or crampy", nerve: "burning or zingy", sharp: "sharp", throb: "throbbing", stiff: "stiff", hug: "squeezing", press: "bloated" };
const andL = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const places = (w) => andL(w.map((k) => RS[k] || k));
const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);

// ---- How it feels: [key, label, plain example] ----
const FEEL = [
  ["ache", "Ache or sore", "Dull. Like a bruise, or a muscle the day after a workout."],
  ["tight", "Tight, cramping, or pulling", "Like a knot or a charley horse. The muscle might feel hard."],
  ["nerve", "Burning, electric, buzzing, or pins and needles", "Zings, tingles, or burns. Clothes or touch might feel wrong on the skin."],
  ["sharp", "Sharp or stabbing", "Sudden and pointy. Often when you move a certain way."],
  ["throb", "Throbbing or pounding", "Pulses, like it's keeping time with your heartbeat."],
  ["stiff", "Stiff", "Hard to get moving. Often eases once you get going."],
  ["hug", "Squeezing band", "Like a belt or a too-tight hug around your chest, ribs, or belly."],
  ["press", "Pressure, bloated, or crampy belly", "Full, gassy, or waves of cramping."],
  ["dunno", "I don't have words for it", "That's fine. I'll work from where it is and what set it off."],
];
const FL = Object.fromEntries(FEEL.map((f) => [f[0], f[1]]));

// ---- What set it off: [key, label] ----
const CLUE = [
  ["moved", "Moved, lifted, or twisted wrong"], ["fell", "Fell or bumped it"], ["sat", "Sat or lay in one spot too long"],
  ["hot", "Got hot or overheated"], ["cold", "Got cold"], ["stress", "Stressed, tense, or upset"],
  ["food", "Haven't eaten or had water in a while"], ["sleep", "Slept badly"], ["potty", "Need the bathroom, or haven't gone in a while"],
  ["meds", "Meds late or missed"], ["meal", "Started after eating"], ["screen", "Long time on a screen"],
  ["new", "This is new. Never felt it like this"],
];
const CL = Object.fromEntries(CLUE.map((c) => [c[0], c[1]]));

// ---- Pain that doesn't feel like pain ----
const HIDE = [
  ["cranky", "Cranky or snappy"], ["focus", "Can't focus"], ["restless", "Can't get comfortable, keep shifting"],
  ["clench", "Jaw or fists clenched"], ["breath", "Holding my breath or breathing shallow"], ["ears", "Shoulders up by my ears"],
  ["slow", "Moving slower or limping more than usual"], ["tired", "More wiped out than usual"], ["touch", "Don't want to be touched"],
];

// ---- Safety first: [key, text, level] 911 = call now, doc = call your doctor today ----
const FLAGS = [
  ["chest", "Chest pain, pressure, or squeezing with shortness of breath, sweating, nausea, or pain in the arm, jaw, or back", "911"],
  ["stroke", "Face drooping, arm or leg suddenly weak on one side, slurred speech, or sudden confusion", "911"],
  ["head", "Sudden, worst headache of your life, or a headache after hitting your head", "911"],
  ["bladder", "Back pain with new trouble controlling your bladder or bowels, or numbness between your legs", "911"],
  ["fever", "Fever with a stiff neck, or fever with bad back pain", "doc"],
  ["belly", "Belly pain that's severe and constant, with vomiting, blood, black stool, or a hard belly", "doc"],
  ["hurt", "You fell or got hurt and can't put weight on it, or something looks bent or very swollen", "doc"],
  ["ms", "New or worse MS symptoms (vision, weakness, numbness, balance) lasting more than a day", "neuro"],
];

// ---- Kinds of pain. Each: name, what it is, steps [title, detail, action?], when to call ----
// action: ["toy", mode] | ["guide", id] | ["fit", cat] | ["tel", "911"]
const KIND = {
  heat: { n: "Heat flare", what: "With MS, getting warm can make nerve pain, weakness, and fatigue flare up. It usually eases once you cool down.", steps: [
    ["Cool down first", "Cold drink, fan or AC, and a cool damp cloth on your neck and wrists.", ["guide", "msheat"]],
    ["Rest somewhere cool for 15 to 20 minutes", "Lie down if you can. Let your body temperature come down."],
    ["Check again once you're cool", "If the pain eases as you cool, it was the heat. That's useful to know."]],
    call: "If it doesn't ease once you're cool, or you have new weakness or vision changes, call your neurologist." },
  nerve: { n: "Nerve pain", what: "Burning, zinging, or pins and needles usually comes from nerves, not muscles. It's common with MS. Stretching and heat often don't help it much.", steps: [
    ["Take your nerve pain medicine if it's due", "Only as prescribed. Don't double up if you missed one; ask your pharmacist."],
    ["Cool, not hot", "Wrap a cool pack in a towel, 10 to 15 minutes. Skip it if cold makes it worse."],
    ["Change the feeling", "Firm pressure with your hand, a snug sock or sleeve, or rub the area. Some textures calm nerve pain better than ice does."],
    ["Give your brain something else for 5 minutes", "Nerve pain gets louder when you watch it.", ["toy", "wrap"]],
    ["Read up on MS pain types", "Nerve pain, the MS hug, and face pain each have their own fixes.", ["guide", "mspain"]]],
    call: "New, spreading, or lasting more than a day? Call your neurologist. An electric zing down your back when you bend your neck is worth mentioning at your next visit." },
  hug: { n: "MS hug", what: "A squeezing band around the chest, ribs, or belly. It's a nerve-driven muscle spasm, common with MS. Scary, usually not dangerous. But chest pain needs ruling out first.", steps: [
    ["Slow breaths: in for 4, out for 6", "Long breaths out relax the muscles between your ribs.", ["toy", "breathe"]],
    ["Loosen anything tight", "Bra, waistband, belt, compression shirt."],
    ["Try pressure, or try loose", "Some people feel better with firm, even pressure from a flat hand or a wrap. Others need nothing touching. Try both."],
    ["Cool down if you're warm", "Heat can set it off."]],
    call: "Chest pressure with shortness of breath, sweating, nausea, or pain in your arm or jaw: call 911. You can't tell a hug from your heart on your own.", tel: true },
  spasm: { n: "Muscle spasm or tightness", what: "A muscle clamped down and won't let go. With MS this can be spasticity: stiff, tight, or jumpy muscles.", steps: [
    ["Slow stretch, 30 seconds, no bouncing", "Stretch the tight muscle to a mild pull, never pain. Breathe out as you ease in.", ["fit", "yoga"]],
    ["Change position", "If you've been sitting, stand or lie down. If you've been lying, sit up."],
    ["Mild warmth for 10 minutes, if heat is OK for you", "Warm, not hot. Skip it if heat makes your MS worse."],
    ["Drink a glass of water", "Low fluids make cramps worse."],
    ["Read the spasticity guide", "Triggers and what helps.", ["guide", "msspasm"]]],
    call: "Spasms getting stronger or more frequent? Tell your neurologist. There are treatments for spasticity." },
  strain: { n: "Strain or sprain", what: "You probably tweaked a muscle or joint. It usually gets better on its own in a few days to a couple of weeks.", steps: [
    ["Rest it", "Skip the move that hurts. Don't push through it today."],
    ["Cold pack, 15 minutes", "Wrapped in a towel. OK to repeat every couple of hours for the first 2 days."],
    ["Gentle movement after a day", "Move it in the range that doesn't hurt. Total rest makes it stiff."],
    ["Cane on the other side", "If a leg or hip is sore, hold your cane in the hand opposite the sore side."]],
    call: "Can't put weight on it, it's very swollen or looks wrong, or you hit your head: get seen today." },
  stiff: { n: "Stiffness", what: "Joints and muscles get stiff from staying still, bad sleep, or MS. Gentle movement is usually the fix.", steps: [
    ["Move slowly for 2 to 5 minutes", "Ankle circles, shoulder rolls, a seated march.", ["fit", "seat"]],
    ["Warm shower or warm cloth, if heat is OK for you", "Warm, not hot."],
    ["Shift position whenever you notice", "No timer needed. Just change it up when you catch yourself frozen."]],
    call: "Stiffness with a hot, red, swollen joint, or stiffness that's suddenly much worse: call your doctor." },
  tension: { n: "Tension headache or neck tension", what: "Tight muscles in your neck, shoulders, scalp, and jaw. Stress, screens, hunger, and bad sleep set it off.", steps: [
    ["Glass of water and a small snack", "Hunger and thirst headaches are common and easy to fix."],
    ["Drop your shoulders, unclench your jaw", "Teeth apart, tongue resting, shoulders down. Do it 3 times."],
    ["Cool cloth on your forehead or the back of your neck", "5 to 10 minutes."],
    ["Rest your eyes off screens for 10 minutes", "Look at something far away, or close your eyes."]],
    call: "Sudden worst headache of your life, headache with fever and a stiff neck, or after hitting your head: 911 or the ER.", tel: true },
  throbhead: { n: "Pounding headache", what: "A throbbing headache, sometimes with light or sound bothering you. Can be a migraine-type headache.", steps: [
    ["Dark, quiet room. Lie down", "Cut light and noise as much as you can."],
    ["Cool cloth on your forehead or neck", "10 minutes."],
    ["Water", "Small sips if you feel queasy."],
    ["Your usual headache medicine, as directed", "Follow the label or your doctor's plan."]],
    call: "Sudden worst headache of your life, with fever and a stiff neck, vision loss, weakness, or after a head bump: 911 or the ER.", tel: true },
  jaw: { n: "Jaw clenching", what: "Clenching or grinding tires out your jaw muscles. Stress and focus make it worse. You often don't notice you're doing it.", steps: [
    ["Lips together, teeth apart", "Tongue resting on the floor of your mouth. Check a few times today."],
    ["Warm cloth on your jaw", "5 to 10 minutes, if heat is OK for you."],
    ["Soft foods today", "Skip gum, jerky, and tough stuff."]],
    call: "Tooth pain, swelling, or fever: see a dentist soon, same day if your face is swelling. Jaw pain with chest pressure or shortness of breath: call 911." },
  belly: { n: "Belly cramps (IBS-type)", what: "Gut cramps, gas, and bloating. Food, stress, and bathroom timing are the usual triggers.", steps: [
    ["Bathroom first, if you need it", "Don't rush it."],
    ["Warm pack on your belly, 10 to 15 minutes", "Warm, not hot."],
    ["Peppermint tea, or small sips of water", "Peppermint is low-FODMAP and calms gut cramps for many people."],
    ["Loosen your waistband. Lie on your left side or walk slowly", "Either can help gas move."],
    ["Think back: anything high-FODMAP today?", "Jot it in your notes so you can spot the pattern later.", ["guide", "isitbelly"]]],
    call: "Severe pain that won't let up, fever, vomiting, blood, black stool, or a hard belly: get seen today, or call 911 if it's bad." },
  basics: { n: "Running on empty", what: "Hunger, thirst, missed meds, and bad sleep all turn up the pain volume. Fix the basics first. It often helps more than you'd think.", steps: [
    ["Eat something with protein", "Even a few bites."],
    ["Drink a glass of water", ""],
    ["Missed meds? Take them if it's OK to", "Don't double up unless your pharmacist says to."],
    ["Bathroom, then rest 15 minutes", "Lie down somewhere cool."]],
    call: "If fixing the basics doesn't help and it's getting worse, call your doctor." },
  general: { n: "Not sure yet", what: "That's OK. Not knowing is normal, especially if pain is hard for you to read. This kit helps most pain a little and won't make anything worse.", steps: [
    ["Cool down if you're warm", "Heat makes most things worse with MS."],
    ["Water and a small snack", ""],
    ["Change position", "Sit if you're standing, lie down if you're sitting, or the other way around."],
    ["Six slow breaths", "In for 4, out for 6.", ["toy", "breathe"]],
    ["Check again in a while", "I'll ask how it's going on the Today screen."]],
    call: "If it's getting worse, it's new and strong, or something feels wrong, call your doctor. Trust that feeling even if you can't name it." },
};

// ---- Guessing engine: plain scores, so the "why" is easy to say ----
function guess(d) {
  const w = new Set(d.where), f = new Set(d.feel), c = new Set(d.clue), sc = {}, why = {};
  const add = (k, n, r) => { sc[k] = (sc[k] || 0) + n; (why[k] ||= []).push(r); };
  const any = (set, keys) => keys.some((k) => set.has(k));
  const headish = any(w, ["head", "neck", "shoulders", "face"]);
  if (c.has("hot")) add("heat", 4, "You got hot. MS symptoms flare with heat.");
  if (f.has("nerve")) add("nerve", 4, "Burning, zinging, or tingling sounds like nerves.");
  if (f.has("nerve") && any(w, ["arms", "legs", "feet", "face", "skin"])) add("nerve", 1, `It's in your ${w.has("feet") ? "feet" : w.has("legs") ? "legs" : w.has("arms") ? "arms or hands" : w.has("face") ? "face" : "skin"}, a common spot for nerve pain.`);
  if (f.has("nerve") && c.has("hot")) add("heat", 1, "Nerve pain plus heat is a classic MS heat flare.");
  if (f.has("hug")) add("hug", 5, "A squeezing band is how people describe the MS hug.");
  if (f.has("hug") && any(w, ["chest", "belly", "upback"])) add("hug", 1, "It's around your chest or ribs, where the hug usually lands.");
  if (f.has("tight")) add("spasm", 3, "Tight or cramping points to a muscle clamping down.");
  if (f.has("tight") && any(w, ["legs", "lowback", "upback", "neck", "shoulders", "feet"])) add("spasm", 1, "That's a common spot for spasms.");
  if (f.has("tight") && (c.has("sat") || c.has("cold"))) add("spasm", 1, "Sitting still or getting cold tightens muscles.");
  if (f.has("tight") && c.has("food")) add("spasm", 1, "Low fluids make cramps worse.");
  if (c.has("moved")) add("strain", 4, "It started after moving, lifting, or twisting.");
  if (c.has("fell")) add("strain", 4, "You fell or bumped it.");
  if (f.has("sharp")) add("strain", 2, "Sharp pain with movement is typical of a strain.");
  if (f.has("ache") && !headish && !w.has("belly")) add("strain", 1, "Achy and sore fits a tired or strained muscle.");
  if (f.has("stiff")) add("stiff", 4, "You said stiff.");
  if (c.has("sat")) add("stiff", 2, "You've been in one spot too long.");
  if (c.has("sleep") && !headish) add("stiff", 1, "Bad sleep leaves you stiff.");
  if (headish && (f.has("ache") || f.has("tight") || f.has("press") || f.has("dunno") || !f.size)) add("tension", 3, "Head, neck, or shoulders with an ache or tightness is classic tension.");
  if (headish && c.has("stress")) add("tension", 2, "Stress tightens neck and jaw muscles.");
  if (headish && c.has("screen")) add("tension", 2, "Long screen time strains your neck and eyes.");
  if (headish && c.has("food")) add("tension", 1, "Hunger and thirst cause headaches.");
  if (w.has("head") && f.has("throb")) add("throbhead", 5, "Pounding in your head.");
  if (w.has("face") && (f.has("ache") || f.has("tight") || f.has("dunno") || !f.size)) add("jaw", 3, "Jaw or face ache is often clenching.");
  if (w.has("face") && (c.has("stress") || (d.hide || []).includes("clench"))) add("jaw", 2, "Stress or a clenched jaw.");
  if (w.has("belly")) add("belly", 2, "It's in your belly.");
  if (f.has("press")) add("belly", 3, "Bloated or crampy belly.");
  if (w.has("belly") && f.has("tight")) add("belly", 1, "Crampy belly.");
  if (c.has("meal")) add("belly", 2, "It started after eating.");
  if (c.has("potty")) add("belly", 2, "Bathroom timing is off.");
  if (c.has("food")) add("basics", 2, "You haven't eaten or had water in a while.");
  if (c.has("meds")) add("basics", 3, "Meds are late or missed.");
  if (c.has("sleep")) add("basics", 1, "Bad sleep turns up pain.");
  const R = Object.entries(sc).sort((a, b) => b[1] - a[1]).map(([k, s]) => ({ k, s, why: why[k] }));
  if (!R.length || R[0].s < 2) R.unshift({ k: "general", s: 0, why: [d.where.length || d.feel.length ? "Not enough clues to say for sure." : "You couldn't pin it down yet. That's OK."] });
  return R;
}

// ---- "Did it help?" memory: what worked last time for the same kind or the same spot ----
function helpedBefore(k, where) {
  const L = log().filter((e) => e.res === "better" && (e.tried || []).length && (e.k === k || (e.where || []).some((x) => where.includes(x))));
  const e = L[L.length - 1]; if (!e) return null;
  const K = KIND[e.k]; return { e, steps: (e.tried || []).map((i) => K?.steps[i]?.[0]).filter(Boolean) };
}

// ---- Draft and steps ----
const STEPS = ["safe", "where", "feel", "clue", "num", "plan"];
let d = null;
function start(o = {}) { d = { step: "safe", where: [], feel: [], clue: [], hide: [], p: undefined, flag: null, scan: -1, alt: null, tried: [], saved: false, doc: false, note: "", ...o }; }
function back() { // in-app back: one step at a time
  if (!d) return false;
  if (d.flag) { d.flag = null; H.render(); return true; }
  if (d.step === "where" && d.scan >= 0) { d.scan = d.scan === 0 ? -2 : d.scan - 1; H.render(); return true; }
  if (d.step === "where" && d.scan === -2) { d.scan = -1; H.render(); return true; }
  const i = STEPS.indexOf(d.step); if (i <= 0 || d.saved) return false;
  d.step = STEPS[i - 1]; H.render(); return true;
}
const nav = (n, label = "Next") => `<div class="pf-nav">${n > 0 ? `<button class="btn ghost" data-pf="back">Back</button>` : ""}<button class="btn primary lg" data-pf="next">${label}</button></div>`;
const head = (n, h, sub) => `<section class="list-h pf-h"><div><p class="eyebrow">Pain finder · ${n + 1} of 6</p><h1>${h}</h1>${sub ? `<p class="muted">${sub}</p>` : ""}</div></section>`;
const chk = (attr, k, label, on, sub) => `<button type="button" class="pf-opt${on ? " on" : ""}" role="checkbox" aria-checked="${on}" data-${attr}="${k}"><span class="pf-box" aria-hidden="true"></span><span><b>${esc(label)}</b>${sub ? `<span class="muted sm">${esc(sub)}</span>` : ""}</span></button>`;

// Body figure, front and back. Shows what you've picked; the buttons do the picking.
function fig(sel) {
  const on0 = (k) => (sel.includes(k) || sel.includes("skin") ? " on" : "");
  return figW((k) => `class="pf-z${on0(k)}"`, `Body outline, front and back${sel.length ? ". Marked: " + esc(sel.map((k) => RL[k]).join(", ")) : ""}`, "pf-fig");
}
// z(k) returns the attributes for zone k. Shared by the picker figure and the doctor-summary heat map.
function figW(z, label, cls) {
  const body = (ox, back) => `
    <circle ${z("head")} cx="${ox}" cy="22" r="16"/>${back ? "" : `<ellipse ${z("face")} cx="${ox}" cy="29" rx="10" ry="7"/>`}
    <rect ${z("neck")} x="${ox - 6}" y="37" width="12" height="10" rx="3"/>
    <rect ${z(back ? "upback" : "chest")} x="${ox - 20}" y="46" width="40" height="40" rx="9"/>
    <rect ${z(back ? "lowback" : "belly")} x="${ox - 18}" y="87" width="36" height="28" rx="7"/>
    <ellipse ${z("shoulders")} cx="${ox - 25}" cy="52" rx="9" ry="7"/><ellipse ${z("shoulders")} cx="${ox + 25}" cy="52" rx="9" ry="7"/>
    <rect ${z("arms")} x="${ox - 37}" y="59" width="11" height="58" rx="5.5"/><rect ${z("arms")} x="${ox + 26}" y="59" width="11" height="58" rx="5.5"/>
    <circle ${z("arms")} cx="${ox - 31.5}" cy="124" r="6"/><circle ${z("arms")} cx="${ox + 31.5}" cy="124" r="6"/>
    <rect ${z("hips")} x="${ox - 20}" y="116" width="40" height="22" rx="8"/>
    <rect ${z("legs")} x="${ox - 18}" y="139" width="15" height="84" rx="7"/><rect ${z("legs")} x="${ox + 3}" y="139" width="15" height="84" rx="7"/>
    <ellipse ${z("feet")} cx="${ox - 11}" cy="229" rx="9" ry="5"/><ellipse ${z("feet")} cx="${ox + 11}" cy="229" rx="9" ry="5"/>
    <text x="${ox}" y="250" text-anchor="middle" class="pf-fl">${back ? "Back" : "Front"}</text>`;
  return `<svg class="${cls}" viewBox="0 0 240 258" role="img" aria-label="${label}">${body(60, false)}${body(180, true)}</svg>`;
}

function vSafe() {
  return `${head(0, "Something hurts", "First, a quick safety check. Then we figure out what kind of pain it is and what to try.")}
    <section class="pf-wrap"><h2>Any of these right now?</h2><p class="muted sm">Tap one if it fits. If none do, tap "None of these."</p>
    <div class="pf-opts">${FLAGS.map(([k, t]) => `<button type="button" class="pf-opt flag" data-pff="${k}"><span><b>${esc(t)}</b></span></button>`).join("")}</div></section>
    <div class="pf-nav"><button class="btn primary lg" data-pf="next">None of these</button></div>
    ${H.sick ? `<p class="muted sm">Not really pain? <button class="linkbtn" data-pf="sick">Feeling sick or wiped out instead</button></p>` : ""}
    ${H.nf ? `<p class="muted sm">Numb, tingling, or weird skin feelings? <button class="linkbtn" data-pf="nf">Nerve and skin check</button></p>` : ""}
    <p class="muted fine">Not medical advice. If something feels seriously wrong, trust that and call.</p>`;
}
function vFlag() {
  const f = FLAGS.find((x) => x[0] === d.flag), lv = f[2];
  const t = lv === "911" ? ["Call 911 now", "Don't drive yourself. Unlock the door if you can, and sit or lie down. If you're alone, call first, then text someone close."]
    : lv === "doc" ? ["Get seen today", "Call your doctor's office now and tell them exactly what you tapped. If they're closed or you can't reach them, go to urgent care or the ER. If it gets worse fast, call 911."]
    : ["Call your neurologist today", "New or worse MS symptoms lasting over a day can be a relapse. Call your neurologist's office today. Sudden vision loss, sudden weakness on one side, or trouble speaking: call 911."];
  return `<section class="list-h"><div><p class="eyebrow">Safety check</p><h1>${t[0]}</h1></div></section>
    <section class="pf-wrap pf-flag ${lv}"><p><b>You tapped:</b> ${esc(f[1])}.</p><p>${esc(t[1])}</p>
    <div class="cta-row">${lv === "911" || lv === "doc" ? `<a class="btn sos" href="tel:911">Call 911</a>` : ""}${lv === "ms" ? `<button class="btn ghost" data-pfg="msrelapse">Is it a relapse?</button>` : ""}${d.flag === "chest" ? `<button class="btn ghost" data-pfg="isitheart">Is it a heart attack?</button>` : ""}${d.flag === "stroke" ? `<button class="btn ghost" data-pfg="isitstrokems">Is it a stroke?</button>` : ""}${d.flag === "head" ? `<button class="btn ghost" data-pfg="isithead">Hit my head</button>` : ""}${d.flag === "belly" ? `<button class="btn ghost" data-pfg="isitbelly">IBS or something else?</button>` : ""}</div></section>
    <div class="pf-nav"><button class="btn ghost" data-pf="unflag">I tapped that by mistake</button></div>`;
}
function vWhere() {
  if (d.scan === -2) return `${head(1, "Pain can hide", "If you can't feel pain clearly, your body may still be showing it. Any of these going on?")}
    <section class="pf-wrap"><div class="pf-opts">${HIDE.map(([k, t]) => chk("pfh", k, t, d.hide.includes(k))).join("")}</div>
    <p class="muted sm">Two or more? Something's probably bothering your body. Next we check it slowly, one area at a time.</p></section>
    <div class="pf-nav"><button class="btn ghost" data-pf="scanoff">Back to the list</button><button class="btn primary lg" data-pf="scan0">Start the body scan</button></div>`;
  if (d.scan >= 0) {
    const r = REG[d.scan], has = d.where.includes(r[0]);
    return `<section class="list-h pf-h"><div><p class="eyebrow">Body scan · ${d.scan + 1} of ${REG.length}</p><h1>${esc(r[1])}</h1><p class="muted">${esc(r[2])}</p></div></section>
      <section class="pf-wrap pf-scan"><p class="muted sm">Take 2 slow breaths and just notice. No right answer.</p>
      <div class="pf-opts"><button class="pf-opt${has ? " on" : ""}" data-pfs="yes"><span><b>Something's there</b><span class="muted sm">Hurts, or feels off or weird</span></span></button>
      <button class="pf-opt" data-pfs="no"><span><b>Nothing here</b></span></button><button class="pf-opt" data-pfs="unsure"><span><b>Not sure</b><span class="muted sm">Skip it for now</span></span></button></div>
      ${d.where.length ? `<p class="muted sm">Marked so far: ${esc(d.where.map((k) => RL[k]).join(", "))}.</p>` : ""}</section>
      <div class="pf-nav"><button class="btn ghost" data-pf="back">Back</button><button class="btn ghost" data-pf="scandone">Done scanning</button></div>`;
  }
  return `${head(1, "Where is it?", "Tap every spot that hurts or feels off. Can't tell? Try the slow body scan.")}
    <section class="pf-wrap pf-where">${fig(d.where)}
      <div class="pf-opts two">${REG.map(([k, l]) => chk("pfw", k, l, d.where.includes(k))).join("")}</div>
      <button class="btn ghost pf-scanbtn" data-pf="hide">I can't tell. Help me check</button></section>${nav(1)}`;
}
function vFeel() {
  return `${head(2, "What's it like?", `Tap any that fit. Pick more than one if it's mixed.${d.where.length ? ` Thinking about: your ${esc(places(d.where))}.` : ""}`)}
    <section class="pf-wrap"><div class="pf-opts">${FEEL.map(([k, l, s]) => chk("pfe", k, l, d.feel.includes(k), s)).join("")}</div></section>${nav(2)}`;
}
function vClue() {
  return `${head(3, "What might have set it off?", "Tap any that happened today. Skip if none.")}
    <section class="pf-wrap"><div class="pf-opts two">${CLUE.map(([k, l]) => chk("pfc", k, l, d.clue.includes(k))).join("")}</div></section>${nav(3)}`;
}
function vNum() {
  return `${head(4, "How much is it getting in the way?", "Rate it by what it stops you doing, not by how tough you are. Optional.")}
    <section class="pf-wrap">${H.NMP.scale(d.p, "pfp", "Pain right now, 0 to 10")}</section>${nav(4, d.p == null ? "Skip" : "Next")}`;
}
function actBtn(a) {
  if (!a) return "";
  const [t, v] = a;
  if (t === "toy") return `<button class="btn ghost sm" data-pft="${v}">${v === "breathe" ? "Breathe with me" : v === "wrap" ? "Bubble wrap" : "Open a toy"}</button>`;
  if (t === "guide") return `<button class="btn ghost sm" data-pfg="${v}">Open guide</button>`;
  if (t === "fit") return `<button class="btn ghost sm" data-pfx="${v}">${v === "yoga" ? "Gentle stretches" : "Seated moves"}</button>`;
  return "";
}
function vPlan() {
  const R = guess(d), k = d.alt || R[0].k, K = KIND[k], top = R.find((x) => x.k === k) || R[0], others = R.filter((x) => x.k !== k && x.k !== "general" && x.s >= 2).slice(0, 2);
  const hb = helpedBefore(k, d.where), p = d.p;
  const sum = [d.where.length ? `Where: ${places(d.where)}` : "", d.feel.filter((x) => x !== "dunno").length ? `Feels: ${andL(d.feel.filter((x) => x !== "dunno").map((x) => FS[x]))}` : "", p != null ? `Pain ${p}` : ""].filter(Boolean).join(" · ");
  const hiNote = p != null && p >= 7 ? `<p class="pf-warn"><b>Pain at ${p} is severe.</b> Do the first step, then rest. If it's new, sudden, or keeps climbing, call your doctor.</p>` : "";
  const newNote = d.clue.includes("new") ? `<p class="pf-warn"><b>New pain you've never had before</b> is worth a call to your doctor, even if it's not severe. Try these in the meantime.</p>` : "";
  return `<section class="list-h pf-h"><div><p class="eyebrow">Pain finder · your plan</p><h1>${k === "general" ? "Here's what to try" : `Most likely: ${esc(K.n)}`}</h1>${sum ? `<p class="muted sm">${esc(sum)}</p>` : ""}</div></section>
    ${hiNote}${newNote}
    ${hb ? `<section class="pf-wrap pf-hb"><h2>What helped last time</h2><p>${esc(fmtAgo(hb.e.at))}, for ${esc(hb.e.where?.length ? "your " + places(hb.e.where) : KIND[hb.e.k]?.n.toLowerCase() || "this")}: ${esc(hb.steps.join("; "))}.</p></section>` : ""}
    <section class="pf-wrap"><p>${esc(K.what)}</p>${k !== "general" ? `<details class="pf-why"><summary>Why I think so</summary><ul>${top.why.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></details>` : ""}</section>
    <section class="pf-wrap"><h2>Try these, in order</h2><p class="muted sm">One at a time. Tap each one when you've done it. Doing just the first one counts.</p>
      <ol class="pf-steps">${K.steps.map(([t, s, a], i) => `<li class="${d.tried.includes(i) ? "done" : ""}"><button type="button" class="pf-step" role="checkbox" aria-checked="${d.tried.includes(i)}" data-pfd="${i}"><span class="pf-box" aria-hidden="true"></span><span><b>${esc(t)}</b>${s ? `<span class="sm">${esc(s)}</span>` : ""}</span></button>${actBtn(a)}</li>`).join("")}</ol></section>
    ${others.length ? `<section class="pf-wrap"><h2>Doesn't sound right?</h2><p class="muted sm">It could also be:</p><div class="cta-row">${others.map((o) => `<button class="btn ghost sm" data-pfk="${o.k}">${esc(KIND[o.k].n)}</button>`).join("")}${d.alt ? `<button class="btn ghost sm" data-pfk="">Back to my first guess</button>` : ""}</div></section>` : d.alt ? `<div class="cta-row"><button class="btn ghost sm" data-pfk="">Back to my first guess</button></div>` : ""}
    ${H.nf && (k === "nerve" || d.feel.includes("nerve") || d.where.includes("skin")) ? `<section class="pf-wrap"><p class="muted sm">Burning, tingling, numb or muffled skin, touch that hurts, or restless legs? The nerve and skin check sorts those out in more detail.</p><div class="cta-row"><button class="btn ghost sm" data-pf="nf">Nerve and skin check</button></div></section>` : ""}
    ${docBox()}
    <section class="pf-wrap pf-call"><h2>When to call</h2><p>${esc(K.call)}</p>${K.tel ? `<div class="cta-row"><a class="btn sos sm" href="tel:911">Call 911</a></div>` : ""}</section>
    <div class="pf-nav">${d.saved ? `<button class="btn primary lg" data-pf="done">Done</button>` : `<button class="btn ghost" data-pf="back">Back</button><button class="btn primary lg" data-pf="save">Save. Ask me later if it helped</button>`}</div>
    <p class="muted fine">Saved on this phone only. Not medical advice.</p>`;
}
function docBox() {
  return `<section class="pf-wrap pf-doc"><h2>For your doctor</h2>
    <button type="button" class="pf-step pf-docchk${d.doc ? " on" : ""}" role="checkbox" aria-checked="${d.doc}" data-pfdoc><span class="pf-box" aria-hidden="true"></span><span><b>Add this to my doctor summary</b><span class="sm">It shows up dated, with where, what it felt like, and what you tried. Find it under Health, For your doctor.</span></span></button>
    ${d.doc ? `<label class="fld"><span>Anything else for the doctor? <em>(optional)</em></span><textarea id="pf-note" rows="2" maxlength="200" placeholder="Like: woke me up twice, or started after the new med">${esc(d.note)}</textarea></label>` : ""}</section>`;
}
function fmtAgo(t) { const h = (Date.now() - t) / 36e5; return h < 1 ? "Earlier today" : h < 24 ? `${Math.round(h)} hours ago` : h < 48 ? "Yesterday" : `${Math.round(h / 24)} days ago`; }

function view() {
  if (!d) start();
  if (d.flag) return vFlag();
  return { safe: vSafe, where: vWhere, feel: vFeel, clue: vClue, num: vNum, plan: vPlan }[d.step]();
}
function toggle(arr, k) { const i = arr.indexOf(k); if (i >= 0) arr.splice(i, 1); else arr.push(k); }
function bind(m) {
  const re = () => { H.render(); };
  const tog = (attr, arr, excl) => $$(`[data-${attr}]`, m).forEach((b) => b.onclick = () => {
    const k = b.getAttribute("data-" + attr); toggle(arr, k);
    if (excl && k === excl && arr.includes(k)) arr.splice(0, arr.length, k); else if (excl && k !== excl) { const j = arr.indexOf(excl); if (j >= 0) arr.splice(j, 1); }
    if (attr === "pfw") { const f = $(".pf-fig", m); if (f) f.outerHTML = fig(d.where); }
    $$(`[data-${attr}]`, m).forEach((x) => { const on = arr.includes(x.getAttribute("data-" + attr)); x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
  });
  tog("pfw", d.where); tog("pfe", d.feel, "dunno"); tog("pfc", d.clue); tog("pfh", d.hide);
  $$("[data-pff]", m).forEach((b) => b.onclick = () => { d.flag = b.dataset.pff; logFlag(d.flag); re(); });
  $$("[data-pfs]", m).forEach((b) => b.onclick = () => { const r = REG[d.scan][0], v = b.dataset.pfs; if (v === "yes") { if (!d.where.includes(r)) d.where.push(r); } else { const i = d.where.indexOf(r); if (i >= 0 && v === "no") d.where.splice(i, 1); }
    if (d.scan < REG.length - 1) d.scan++; else { d.scan = -1; d.step = "feel"; } re(); });
  $$("[data-pfd]", m).forEach((b) => b.onclick = () => { toggle(d.tried, +b.dataset.pfd); if (d.saved) persistTried(); const li = b.closest("li"), on = d.tried.includes(+b.dataset.pfd); li.classList.toggle("done", on); b.setAttribute("aria-checked", on); });
  $$("[data-pfk]", m).forEach((b) => b.onclick = () => { d.alt = b.dataset.pfk || null; d.tried = []; re(); });
  const dc = $("[data-pfdoc]", m); if (dc) dc.onclick = () => { d.doc = !d.doc; if (d.saved) persistDoc(); re(); if (d.doc) $("#pf-note")?.focus(); };
  const nt = $("#pf-note", m); if (nt) nt.oninput = () => { d.note = nt.value.slice(0, 200); if (d.saved) persistDoc(); };
  $$("[data-pft]", m).forEach((b) => b.onclick = () => H.toy(b.dataset.pft));
  $$("[data-pfg]", m).forEach((b) => b.onclick = () => H.guide(b.dataset.pfg));
  $$("[data-pfx]", m).forEach((b) => b.onclick = () => H.fit(b.dataset.pfx));
  if ($(".pn-scale", m)) H.NMP.bindScale(m, "pfp", () => d.p, (v) => { d.p = v; const n = $('[data-pf="next"]', m); if (n) n.textContent = v == null ? "Skip" : "Next"; });
  $$("[data-pf]", m).forEach((b) => b.onclick = () => {
    const a = b.dataset.pf, i = STEPS.indexOf(d.step);
    if (a === "next") { d.step = STEPS[Math.min(STEPS.length - 1, i + 1)]; d.scan = -1; return re(); }
    if (a === "back") return back() || H.back();
    if (a === "unflag") { d.flag = null; return re(); }
    if (a === "hide") { d.scan = -2; return re(); }
    if (a === "scanoff") { d.scan = -1; return re(); }
    if (a === "scan0") { d.scan = 0; return re(); }
    if (a === "scandone") { d.scan = -1; d.step = "feel"; return re(); }
    if (a === "save") return saveIt();
    if (a === "sick") return H.sick();
    if (a === "nf") return H.nf();
    if (a === "done") { d = null; H.back(); }
  });
}
function logFlag(f) { const L = log(); L.push({ d: isoOff(0), at: Date.now(), flag: f }); trim(); save(); }
function trim() { const L = log(); if (L.length > PF_MAX) L.splice(0, L.length - PF_MAX); }
let lastId = null;
function saveIt() {
  const R = guess(d), k = d.alt || R[0].k;
  const e = { id: Date.now().toString(36), d: isoOff(0), at: Date.now(), where: d.where.slice(), feel: d.feel.slice(), clue: d.clue.slice(), hide: d.hide.slice(), k, tried: d.tried.slice() };
  if (d.doc) { e.doc = 1; if (d.note.trim()) e.note = d.note.trim().slice(0, 200); }
  if (d.p != null) { e.p = d.p; const pc = (S().pc ||= []); pc.push({ d: e.d, at: e.at, p: d.p, src: "pf" }); }
  log().push(e); trim(); save(); lastId = e.id; d.saved = true;
  toast(d.doc ? "Saved and added to your doctor summary. I'll check on you later." : "Saved. I'll ask how it's going on the Today screen in a bit."); H.render();
}
function persistDoc() { const e = log().find((x) => x.id === lastId); if (!e) return; if (d.doc) { e.doc = 1; const n = d.note.trim().slice(0, 200); if (n) e.note = n; else delete e.note; } else { delete e.doc; delete e.note; } save(); }
function persistTried() { const e = log().find((x) => x.id === lastId); if (e) { e.tried = d.tried.slice(); save(); } }

// ---- Follow-up on Today: 20 minutes to 8 hours after a save, one question ----
const pending = () => { const L = log(); for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e.flag) continue; if (e.res || e.skip) return null; const age = Date.now() - e.at; return age >= 20 * 6e4 && age <= 8 * 36e5 ? e : null; } return null; };
let fu = null; // { id, ans }
function followCard() {
  const e = pending(); if (!e && !fu) return "";
  if (fu && fu.ans) {
    const x = log().find((y) => y.id === fu.id), K = KIND[x?.k] || KIND.general;
    if (fu.ans === "better") return `<section class="share-box pf-fu"><div><h2>Good. Noted what helped</h2><p class="muted sm">${x?.tried?.length ? `Next time this shows up, I'll remind you: ${esc(x.tried.map((i) => K.steps[i]?.[0]).filter(Boolean).join("; "))}.` : "Next time, tap the steps you tried so I can remind you what worked."} Feeling better is when people overdo it. Go easy.</p></div><button class="btn ghost" data-pfu="ok">Got it</button></section>`;
    if (fu.ans === "same") { const left = K.steps.map((s, i) => [s, i]).filter(([, i]) => !(x?.tried || []).includes(i));
      return `<section class="share-box pf-fu"><div><h2>Still there. Next thing to try</h2>${left.length ? `<p><b>${esc(left[0][0][0])}.</b> ${esc(left[0][0][1] || "")}</p>` : `<p>You've tried the whole list for ${esc(K.n.toLowerCase())}. It may be a different kind of pain. Run the finder again, and consider calling your doctor if it's sticking around.</p>`}</div><div class="cta-row"><button class="btn primary" data-go-pf>Run the finder again</button><button class="btn ghost" data-pfu="ok">OK</button></div></section>`; }
    return `<section class="share-box pf-fu worse"><div><h2>Getting worse</h2><p>${esc(K.call)}</p><p class="muted sm">Worse and you can't explain why? Call your doctor's office today. Severe, sudden, or with chest pain, weakness, numbness, fever, or a head injury: call 911.</p></div><div class="cta-row"><a class="btn sos sm" href="tel:911">Call 911</a><button class="btn ghost" data-go-pf>Run the finder again</button><button class="btn ghost" data-pfu="ok">OK</button></div></section>`;
  }
  const K = KIND[e.k] || KIND.general;
  return `<section class="share-box pf-fu"><div><p class="eyebrow">Checking on you</p><h2>${esc(e.where?.length ? `Your ${places(e.where)}` : "That pain")} from ${esc(fmtAgo(e.at).toLowerCase())}</h2><p class="muted sm">You were working on ${esc(K.n.toLowerCase())}. How is it now?</p></div>
    <div class="cta-row"><button class="btn ghost" data-pfu="better">Better</button><button class="btn ghost" data-pfu="same">Same</button><button class="btn ghost" data-pfu="worse">Worse</button><button class="btn ghost sm" data-pfu="skip">Skip</button></div></section>`;
}
function bindFollow(m) {
  $$("[data-pfu]", m).forEach((b) => b.onclick = () => {
    const a = b.dataset.pfu;
    if (a === "ok") { fu = null; return H.render(); }
    const e = pending(); if (!e) { fu = null; return H.render(); }
    if (a === "skip") { e.skip = 1; save(); fu = null; return H.render(); }
    e.res = a; e.resAt = Date.now(); save(); fu = { id: e.id, ans: a }; H.render();
  });
}

// ---- Health tab card, Today button, doctor summary ----
function card() {
  const L = log().filter((e) => !e.flag && e.d >= isoOff(-6));
  return `<section class="share-box pf-card"><div><h2>Something hurts?</h2><p class="muted sm">Figure out where, what kind, and what to try. Has a slow body scan for when you can't tell.${L.length ? ` Used ${L.length} time${L.length === 1 ? "" : "s"} this week.` : ""}</p></div><button class="btn primary" data-go-pf>Pain finder</button></section>`;
}
const btn = (cls = "ghost") => `<button class="btn ${cls}" data-go-pf>Something hurts?</button>`;
// v172: where it hurt, counted, for the doctor-summary body map
function areas(from) { const c = {}, E = log().filter((e) => !e.flag && e.d >= from && (e.where || []).length); E.forEach((e) => e.where.forEach((k) => c[k] = (c[k] || 0) + 1)); return { c, n: E.length }; }
function heatFig(c) {
  const mx = Math.max(1, ...Object.entries(c).filter(([k]) => k !== "skin").map(([, n]) => n));
  const z = (k) => c[k] ? `class="hv-z on" style="fill-opacity:${(0.3 + 0.7 * c[k] / mx).toFixed(2)}"` : `class="hv-z"`;
  const list = Object.entries(c).filter(([k]) => k !== "skin").sort((a, b) => b[1] - a[1]).map(([k, n]) => `${RL[k] || k} ${n}`).join(", ");
  return figW(z, esc(`Where it hurt: ${list || "none marked"}${c.skin ? `. All over or skin ${c.skin}` : ""}`), "hv-fig");
}
const RNAME = RL;
function lines(from) {
  const E = log().filter((e) => !e.flag && e.d >= from); if (!E.length) return [];
  const cnt = (key, map) => { const c = {}; E.forEach((e) => (e[key] || []).forEach((k) => c[k] = (c[k] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${(map === RL ? RS[k] : FS[k]) || lc(map[k] || k)} ${n}`).join(", "); };
  const kc = {}; E.forEach((e) => kc[e.k] = (kc[e.k] || 0) + 1);
  const kinds = Object.entries(kc).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${KIND[k]?.n.toLowerCase() || k} ${n}`).join(", ");
  const ans = E.filter((e) => e.res), better = ans.filter((e) => e.res === "better").length;
  const F = log().filter((e) => e.flag && e.d >= from);
  return [`Pain finder uses: ${E.length}. Most common areas: ${cnt("where", RL) || "not marked"}. Described as: ${cnt("feel", FL) || "no words"}. Best guess: ${kinds}.${ans.length ? ` Self-care helped ${better} of ${ans.length} times followed up.` : ""}`,
    ...docLines(from),
    F.length ? `Safety flags tapped in the pain finder: ${F.map((e) => `${e.d} ${FLAGS.find((x) => x[0] === e.flag)?.[1].split(",")[0].toLowerCase() || e.flag}`).join("; ")}.` : ""].filter(Boolean);
}
// One dated line per entry the user marked for the doctor
function entryLine(e) {
  const K = KIND[e.k], f = (e.feel || []).filter((x) => x !== "dunno"), c = (e.clue || []).map((k) => lc(CLUE.find((x) => x[0] === k)?.[1] || k));
  const t = (e.tried || []).map((i) => K?.steps[i]?.[0]).filter(Boolean);
  const day = new Date(e.d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return `- ${day}: ${[e.where?.length ? places(e.where) : "place not marked", f.length ? `felt ${andL(f.map((x) => FS[x] || x))}` : "", e.p != null ? `pain ${e.p}/10` : "", c.length ? `set off by: ${c.join(" / ")}` : "", K && e.k !== "general" ? `my guess: ${K.n.toLowerCase()}` : "", t.length ? `tried: ${t.map(lc).join(" + ")}` : "", e.res ? `later: ${{ better: "better", same: "no change", worse: "worse" }[e.res] || e.res}` : ""].filter(Boolean).join("; ")}.${e.note ? ` Note: ${e.note}` : ""}`;
}
function docLines(from) {
  const E = log().filter((e) => !e.flag && e.doc && e.d >= from).slice(-15);
  return E.length ? ["Pain entries I picked for this visit:", ...E.map(entryLine)] : [];
}
// Picker on the doctor summary screen: add or remove recent pain finder entries
function docPick(from) {
  const E = log().filter((e) => !e.flag && e.d >= from).slice(-10).reverse();
  if (!E.length) return "";
  return `<div class="pf-pick"><p class="sm"><b>Pain finder entries</b> <span class="muted">Tap to add or remove from the summary.</span></p><div class="pf-opts">${E.map((e) => { const K = KIND[e.k]; const day = new Date(e.d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
    return `<button type="button" class="pf-step${e.doc ? " on" : ""}" role="checkbox" aria-checked="${!!e.doc}" data-pfdk="${esc(e.id)}"><span class="pf-box" aria-hidden="true"></span><span><b>${esc(day)}: ${esc(e.where?.length ? places(e.where) : "place not marked")}</b><span class="sm">${esc([K && e.k !== "general" ? K.n : "", e.p != null ? `pain ${e.p}` : ""].filter(Boolean).join(" · "))}</span></span></button>`; }).join("")}</div></div>`;
}
function bindPick(m, changed) {
  $$("[data-pfdk]", m).forEach((b) => b.onclick = () => { const e = log().find((x) => x.id === b.dataset.pfdk); if (!e) return; if (e.doc) { delete e.doc; } else e.doc = 1; save();
    b.classList.toggle("on", !!e.doc); b.setAttribute("aria-checked", !!e.doc); changed?.(); });
}
// Plan-screen nudge after a check-in that mentions pain
function nudge(sr) {
  if (!sr || !((sr.body || 1) >= 2 || (sr.pain != null && sr.pain >= 3))) return "";
  if (log().some((e) => !e.flag && Date.now() - e.at < 3 * 36e5)) return "";
  return `<section class="share-box pf-card"><div><h2>Not sure what kind of pain it is?</h2><p class="muted sm">The pain finder asks a few easy questions, then tells you what to try first.</p></div><button class="btn primary" data-go-pf>Pain finder</button></section>`;
}

return { view, bind, start, back, card, btn, lines, areas, heatFig, RNAME, docPick, bindPick, nudge, followCard, bindFollow, guess, KIND };
};
