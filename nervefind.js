/* Nerve and skin check (v175): for weird sensations you can't name. Muffled or "a layer between my skin and the world",
   pins and needles, burning, zaps, touch that hurts, legs that need to move. One question per screen, every step
   skippable. Safety check first, then where, what it feels like, two optional home tests, restless-legs questions,
   and how long. It names the likely patterns (can be more than one), gives things to try, and writes the plain-words
   version for your doctor. No timers. Saved on this phone only. Not medical advice. */
window.NMNerveFind = function (H) {
"use strict";
const { $, $$, esc, save, toast, isoOff } = H;
const S = () => H.S();
const log = () => (S().ns ||= []);
const NS_MAX = 200;

const FLAGS = [
  ["stroke", "Sudden numbness or weakness on one side, a drooping face, or trouble speaking", "911"],
  ["saddle", "Numb between your legs or inner thighs, or new trouble holding pee or poop", "911"],
  ["legs", "Both legs suddenly weak, or you suddenly can't stand or walk", "911"],
  ["wound", "A cut, blister, or burn on a numb spot, or skin that's red, hot, or swollen", "doc"],
  ["new", "New, spreading, or worse numbness or weakness that's lasted over a day", "ms"],
];
const WHERE = [
  ["feet", "Feet or toes"], ["legs", "Legs"], ["arms", "Arms or hands"], ["trunk", "Chest, belly, or ribs"],
  ["back", "Neck or back"], ["face", "Face"], ["all", "All over, or it moves around"],
];
const WS = { feet: "feet", legs: "legs", arms: "arms or hands", trunk: "chest or belly", back: "neck or back", face: "face", all: "skin all over" };
// [key, label, example, doctor word]
const FEEL = [
  ["muff", "Muffled or far away", "Like a thin layer between your skin and your clothes, or wearing a stocking or glove.", "reduced sensation (hypoesthesia)"],
  ["numb", "Numb or dead", "Like a dental shot. Less feeling, or none.", "numbness (hypoesthesia)"],
  ["pins", "Tingling or pins and needles", "Like a foot waking up after it fell asleep.", "paresthesia"],
  ["burn", "Burning or hot", "But the skin isn't hot to the touch.", "burning pain (dysesthesia)"],
  ["cold", "Painfully cold or icy", "But the skin isn't actually cold.", "painful cold (dysesthesia)"],
  ["shock", "Electric zaps or shocks", "Sudden jolts. Bending your head forward may set one off.", "electric shock pain"],
  ["itch", "Itchy or crawling", "Bugs crawling, or itch with no rash. Scratching doesn't fix it.", "itch or crawling (dysesthesia)"],
  ["wet", "Wet, trickling, or buzzing", "Like water dripping on you, or a phone vibrating.", "dysesthesia"],
  ["tight", "Tight, squeezed, or swollen", "But nothing looks swollen. A band around your middle counts.", "tightness (dysesthesia)"],
  ["touch", "Touch hurts", "Clothes, sheets, a light touch, or a breeze feels painful or wrong.", "allodynia"],
  ["urge", "My legs need to move", "A pull to move them that's hard to ignore, mostly sitting or lying down.", ""],
  ["dunno", "Weird, but I have no words for it", "That's fine. The next steps help sort it.", ""],
];
const FS = { muff: "muffled", numb: "numb", pins: "tingling", burn: "burning", cold: "painful cold", shock: "zaps", itch: "itch or crawling", wet: "wet or buzzing", tight: "tight or squeezed", touch: "touch hurts", urge: "urge to move" };
const FD = Object.fromEntries(FEEL.map((f) => [f[0], f[3]]));
const TESTS = [
  ["brush", "Soft brush test", "Lightly stroke the strange spot with a tissue, soft cloth, or makeup brush. Then the same on a spot that feels normal.", [["hurt", "Hurts or feels wrong"], ["less", "Weaker or muffled"], ["same", "About the same"]]],
  ["cool", "Cool spoon test", "Touch a spoon from the fridge (not the freezer) to the strange spot, then to a normal spot.", [["hurt", "Hurts or burns"], ["less", "Less cold, or can't tell"], ["same", "About the same"]]],
  ["press", "Firm press", "Press a flat hand firmly on the spot for a few slow breaths.", [["better", "Feels better"], ["worse", "Worse"], ["same", "No change"]]],
];
const RLSQ = [
  ["q1", "Do you get an urge to move your legs?", "Usually with an uncomfortable feeling in them."],
  ["q2", "Does it start or get worse when you rest?", "Sitting, lying down, a long car ride."],
  ["q3", "Does moving ease it, at least while you move?", "Walking or stretching."],
  ["q4", "Is it worse in the evening or at night?", ""],
  ["cramp", "Is it really a hard cramp or knot in the muscle?", "Like a charley horse you can feel tighten."],
];
const YN = [["y", "Yes"], ["n", "No"], ["u", "Not sure"]];
const DUR = [["new", "Started today or yesterday"], ["days", "A few days"], ["weeks", "Weeks"], ["months", "Months or longer"], ["onoff", "Comes and goes"]];
const BOTH = [["odd", "Odd, but it doesn't hurt"], ["hurts", "It hurts"], ["stops", "It stops me doing things or sleeping"]];

// Sources shown in the app
const SRC = [
  ["NMSS: pain and sensory symptoms", "https://www.nationalmssociety.org/For-Professionals/Clinical-Care/Managing-MS/Symptom-Management/Pain-Sensory-Problems"],
  ["Can Do MS: numbness in MS", "https://cando-ms.org/resource/understanding-numbness-in-multiple-sclerosis/"],
  ["MedlinePlus: nerve damage safety and foot care", "https://medlineplus.gov/ency/article/000593.htm"],
  ["DN4 nerve pain questionnaire", "https://aci.health.nsw.gov.au/__data/assets/pdf_file/0014/212900/DN4_Assessment_Tool.pdf"],
  ["NHS: allodynia and desensitisation", "https://leaflets.ekhuft.nhs.uk/pain-allodynia-and-desensitisation-therapy/html/"],
  ["NINDS: restless legs syndrome", "https://www.ninds.nih.gov/health-information/disorders/restless-legs-syndrome"],
  ["AASM 2024 RLS guideline summary", "https://aasm.org/summary-of-new-clinical-practice-guideline-for-rls-and-plmd/"],
  ["Restless legs in MS (review)", "https://link.springer.com/article/10.1007/s10072-022-06364-6"],
];

// ---- Draft ----
let d = null;
function start(o = {}) { d = { step: "safe", where: [], feel: [], t: {}, r: {}, dur: null, both: null, heat: null, flag: null, okFlag: false, saved: false, ...o }; }
const legsy = () => d.where.some((w) => w === "legs" || w === "feet") || d.feel.includes("urge");
const steps = () => ["safe", "where", "feel", "test", ...(legsy() ? ["rls"] : []), "when", "plan"];
function back() {
  if (!d) return false;
  if (d.flag) { d.flag = null; H.render(); return true; }
  const L = steps(), i = L.indexOf(d.step); if (i <= 0 || d.saved) return false;
  d.step = L[i - 1]; H.render(); return true;
}
const head = (h, sub) => { const L = steps(), n = L.indexOf(d.step); return `<section class="list-h pf-h"><div><p class="eyebrow">Nerve and skin check · ${n + 1} of ${L.length}</p><h1>${h}</h1>${sub ? `<p class="muted">${sub}</p>` : ""}</div></section>`; };
const nav = (label = "Next") => `<div class="pf-nav">${d.step !== "safe" ? `<button class="btn ghost" data-nf="back">Back</button>` : ""}<button class="btn primary lg" data-nf="next">${label}</button></div>`;
const chk = (attr, k, label, on, sub) => `<button type="button" class="pf-opt${on ? " on" : ""}" role="checkbox" aria-checked="${on}" data-${attr}="${k}"><span class="pf-box" aria-hidden="true"></span><span><b>${esc(label)}</b>${sub ? `<span class="muted sm">${esc(sub)}</span>` : ""}</span></button>`;
const rad = (grp, opts, cur) => `<div class="nf-seg" role="radiogroup">${opts.map(([k, l]) => `<button type="button" class="btn ghost sm${cur === k ? " on" : ""}" role="radio" aria-checked="${cur === k}" data-nfr="${grp}" data-v="${k}">${esc(l)}</button>`).join("")}</div>`;
const andL = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

// ---- Screens ----
function vSafe() {
  return `${head("Weird nerve or skin feelings", "Numb, muffled, tingling, burning, zaps, touch that hurts, or legs that won't settle. First a quick safety check, then we sort out what it might be and what to try.")}
    <section class="pf-wrap"><h2>Any of these right now?</h2><p class="muted sm">Tap one if it fits. If none do, tap "None of these."</p>
    <div class="pf-opts">${FLAGS.map(([k, t]) => `<button type="button" class="pf-opt flag" data-nff="${k}"><span><b>${esc(t)}</b></span></button>`).join("")}</div></section>
    <div class="pf-nav"><button class="btn primary lg" data-nf="next">None of these</button></div>
    <p class="muted fine">Not medical advice. If something feels seriously wrong, trust that and call.</p>`;
}
function vFlag() {
  const f = FLAGS.find((x) => x[0] === d.flag), lv = f[2];
  const t = lv === "911" ? ["Call 911 now", d.flag === "saddle" ? "Numbness between the legs or new bladder or bowel trouble can mean pressure on the nerves at the base of the spine. That needs the ER now." : "These can be signs of a stroke or a spinal cord emergency. Don't drive yourself. Unlock the door if you can, then sit or lie down."]
    : lv === "doc" ? ["Get it looked at today", "Skin you can't feel well can hide an injury or infection that gets worse fast. Call your doctor's office today, or go to urgent care. Keep weight and pressure off it."]
    : ["Call your neurologist today", "New or worse numbness or weakness lasting over a day can be a relapse. Call today. A fever or infection can also bring old symptoms back, so mention if you feel sick."];
  return `<section class="list-h"><div><p class="eyebrow">Safety check</p><h1>${t[0]}</h1></div></section>
    <section class="pf-wrap pf-flag ${lv}"><p><b>You tapped:</b> ${esc(f[1])}.</p><p>${esc(t[1])}</p>
    <div class="cta-row">${lv === "911" ? `<a class="btn sos" href="tel:911">Call 911</a>` : ""}${lv === "ms" ? `<button class="btn ghost" data-nfg="msrelapse">Is it a relapse?</button>` : ""}${d.flag === "stroke" ? `<button class="btn ghost" data-nfg="isitstrokems">Is it a stroke?</button>` : ""}</div></section>
    <div class="pf-nav"><button class="btn ghost" data-nf="unflag">I tapped that by mistake</button>${lv !== "911" ? `<button class="btn primary" data-nf="goon">I'll call. Keep going</button>` : ""}</div>`;
}
function vWhere() {
  return `${head("Where do you feel it?", "Tap every spot. Both sides or one side doesn't matter here.")}
    <section class="pf-wrap"><div class="pf-opts two">${WHERE.map(([k, l]) => chk("nfw", k, l, d.where.includes(k))).join("")}</div></section>${nav()}`;
}
function vFeel() {
  return `${head("What's it like?", "Tap any that fit, even if it's only close. Mixed is normal.")}
    <section class="pf-wrap"><div class="pf-opts">${FEEL.map(([k, l, s]) => chk("nfe", k, l, d.feel.includes(k), s)).join("")}</div></section>${nav()}`;
}
function vTest() {
  return `${head("Two-minute home tests", "Optional. Compare the strange spot to a normal one. Nothing sharp or hot, ever.")}
    ${TESTS.map(([k, h, how, opts]) => `<section class="pf-wrap nf-test"><h2>${esc(h)}</h2><p class="muted sm">${esc(how)}</p>${rad(k, opts, d.t[k])}</section>`).join("")}
    ${nav(Object.keys(d.t).length ? "Next" : "Skip")}`;
}
function vRls() {
  return `${head("About your legs", "These are the questions doctors use for restless legs. Skip any you're not sure of.")}
    ${RLSQ.map(([k, q, s]) => `<section class="pf-wrap nf-test"><h2>${esc(q)}</h2>${s ? `<p class="muted sm">${esc(s)}</p>` : ""}${rad(k, YN, d.r[k])}</section>`).join("")}${nav()}`;
}
function vWhen() {
  return `${head("A bit more", "Optional, but it changes the advice.")}
    <section class="pf-wrap nf-test"><h2>How long has it been like this?</h2>${rad("dur", DUR, d.dur)}</section>
    <section class="pf-wrap nf-test"><h2>How much does it bother you?</h2>${rad("both", BOTH, d.both)}</section>
    <section class="pf-wrap nf-test"><h2>Worse when you're hot?</h2><p class="muted sm">After a shower, exercise, a warm room, or a fever.</p>${rad("heat", YN, d.heat)}</section>${nav("See what it might be")}`;
}

// ---- Patterns ----
function dn4(x) { // DN4 interview items (tingling and pins merged here) plus touch exam items we can approximate at home
  const f = x.feel, t = x.t || {};
  return [f.includes("burn"), f.includes("cold"), f.includes("shock"), f.includes("pins"), f.includes("numb") || f.includes("muff"), f.includes("itch"), t.brush === "less", t.brush === "hurt"].filter(Boolean).length;
}
function rlsCount(x) { return ["q1", "q2", "q3", "q4"].filter((k) => (x.r || {})[k] === "y").length; }
function guess(x) {
  const f = x.feel, t = x.t || {}, r = x.r || {}, hurt = x.both === "hurts" || x.both === "stops", P = [];
  const nRls = rlsCount(x);
  if (nRls === 4 && r.cramp !== "y") P.push("rls");
  if (f.includes("touch") || t.brush === "hurt" || t.cool === "hurt") P.push("touch");
  if (f.some((k) => ["burn", "cold", "shock"].includes(k)) || (hurt && f.some((k) => ["pins", "itch", "wet", "tight"].includes(k)))) P.push("nerve");
  if (f.includes("muff") || f.includes("numb") || t.brush === "less" || t.cool === "less") P.push("numb");
  if (!P.includes("nerve") && f.some((k) => ["pins", "itch", "wet", "tight"].includes(k))) P.push("odd");
  if (f.includes("tight") && x.where.includes("trunk")) P.push("hug");
  if (r.cramp === "y") P.push("cramp");
  if (nRls >= 2 && nRls < 4 && r.cramp !== "y") P.push("rlsmaybe");
  if (!P.length) P.push("general");
  return P;
}
const PAT = {
  numb: { n: "Muffled skin", term: "reduced sensation (hypoesthesia)",
    what: "Your nerves are sending a quieter signal than usual. In MS, spots in the brain or spinal cord can do this. The \"thin layer between my skin and the world\" feeling, or wearing a sock or glove, is one of the most common ways people describe it. It isn't dangerous by itself. The risk is hurting yourself without noticing.",
    steps: [["Look at your feet and legs once a day", "Soles, heels, between the toes. A mirror or phone camera helps. You're looking for cuts, blisters, or burns you didn't feel."],
      ["Test water with your elbow or a thermometer", "Not with the muffled part. Skip heating pads and hot water bottles on numb skin."],
      ["Shoes on, and look where you step", "Muffled feet tell your brain less about where they are. Good light, cane in hand, clear floors.", ["fit", "bal"]],
      ["Give it strong, clear input", "Firm rubbing with a towel, snug socks or leggings, or a textured mat. Some people say it makes the area feel more there. Stop if it hurts."],
      ["Tell your neurologist", "Especially if it's new, spreading, or making you trip."]] },
  nerve: { n: "Nerve pain", term: "neuropathic pain",
    what: "Pain made by the nerves themselves, not by an injury in the skin or muscle. Burning, icy, and electric are the classic words. Regular painkillers often don't touch it, but there are medicines that do.",
    steps: [["Try cool first", "Cool cloth, cool shower, a fan. If cold makes it worse, try gentle warmth instead. Never hot on skin that's numb."],
      ["Firm, steady pressure", "A snug sock, a compression sleeve, or a flat hand. Firm touch often gets through when light touch hurts."],
      ["Give your brain something else", "Nerve pain gets louder when you watch it.", ["toy", "wrap"]],
      ["Take nerve pain meds as prescribed", "They work over days and weeks, not minutes. Skipping doses can bring it back."],
      ["Ask about options", "The NMSS lists gabapentin, pregabalin, and some antidepressants for MS nerve pain, capsaicin cream for some spots, and mindfulness or CBT for living with it. Already on one and it's not enough? Say so. Doses and choices can change."]] },
  odd: { n: "Pins and needles, and odd feelings", term: "paresthesia",
    what: "Tingling, buzzing, trickling, or crawling with no cause on the skin. Very common in MS. Annoying, usually harmless, and often louder when you're hot or tired.",
    steps: [["Cool down if you're warm", "Heat turns up MS sensations. A cool drink or cool cloth can turn them back down.", ["guide", "msheat"]],
      ["Change position or move gently", "Shift, stretch, or walk a few steps."],
      ["Itch with no rash: cool cloth, not nails", "Scratching nerve itch doesn't help and can break the skin."],
      ["Give your brain something else", "", ["toy", "wrap"]],
      ["Mention it at your next visit", "If it's wrecking sleep or your day, there are medicines that can help."]] },
  touch: { n: "Touch-sensitive skin", term: "allodynia",
    what: "Things that shouldn't hurt, do: clothes, sheets, a light touch, a breeze. The nerves are turned up too high. Light, moving touch is usually the worst.",
    steps: [["Soft, smooth clothes", "Seamless socks, tagless shirts, cotton or silk. No elastic on the sore spot. Try snug and loose, and see which your skin likes."],
      ["Keep the sheets off", "A pillow under the blanket at the foot of the bed holds it off your feet."],
      ["Press, don't stroke", "Pat dry instead of rubbing. Firm touch is usually easier than light."],
      ["Lukewarm water", "Not hot, not cold."],
      ["Try gentle desensitizing", "A few minutes, a few times a day: rub a soft texture like silk or a cotton ball from the normal edge toward the sore patch. When that's OK, step up to a rougher one over days or weeks. Mild discomfort is OK. Stop if it's unbearable, and never on broken skin. An OT or PT can set this up with you."]] },
  rls: { n: "Restless legs pattern", term: "restless legs syndrome (RLS)",
    what: "You said yes to all four questions doctors use for restless legs. It's common in MS: a review found it in about 28% of people with MS, versus 8% without. It's very treatable, and a simple blood test is part of the workup.",
    steps: [["Get up and walk, or stretch your calves", "Moving is the fastest relief, even if it only lasts while you move.", ["fit", "yoga"]],
      ["Massage your legs", ""],
      ["Warm bath, heating pad, or ice pack", "Warm, not hot, if heat makes your MS worse."],
      ["Keep your brain busy in the evening", "Puzzles, a game, a hobby. Sitting bored makes it worse."],
      ["Cut caffeine, alcohol, and nicotine, especially later in the day", "And keep a regular sleep schedule."]],
    doc: "Ask: \"Could this be restless legs? Can you check my ferritin and transferrin saturation?\" Doctors often treat with iron when ferritin is 75 or under, which is higher than the usual normal cutoff. Ask if any of your meds can make it worse, like older allergy and sleep pills (diphenhydramine), some antidepressants, or some anti-nausea meds. Don't stop anything on your own. Current guidelines favor gabapentin or pregabalin over the older dopamine medicines. If you already take one of those, say so." },
  rlsmaybe: { n: "Some restless legs signs", term: "possible RLS",
    what: "You matched some, not all, of the four restless legs questions. Worth watching for a week or two.",
    steps: [["Notice when it happens", "Evenings? Sitting still? Easing when you walk? Run this check again on a bad night."],
      ["Walk, stretch, or massage when it starts", ""],
      ["Cut caffeine and alcohol later in the day", ""]] },
  hug: { n: "Squeezing band: the MS hug", term: "MS hug (dysesthesia)",
    what: "A tight band around the chest or belly. It's a nerve sensation, but chest tightness can be your heart, so if it's new, crushing, or comes with shortness of breath, call 911.",
    steps: [["Firm pressure or a snug wrap", "Many people find a firm hand or a snug shirt helps more than loose clothes."],
      ["Slow breaths: in for 4, out for 6", "", ["toy", "breathe"]],
      ["Read the MS pain guide", "", ["guide", "mspain"]]] },
  cramp: { n: "Cramps or spasms", term: "muscle cramps or spasticity",
    what: "A muscle that knots or tightens is a different problem from restless legs, with a different fix.",
    steps: [["Gently stretch the muscle", "Slow, no bouncing.", ["fit", "yoga"]],
      ["Read the spasm guide", "", ["guide", "msspasm"]]] },
  general: { n: "Weird, but no clear pattern", term: "",
    what: "That's normal. MS sensations are hard to name. Running this a few times on different days builds a picture you can show your doctor.",
    steps: [["Cool down if you're warm", "", ["guide", "msheat"]],
      ["Change position or move a little", ""],
      ["Give your brain something else", "", ["toy", "wrap"]]] },
};

function actBtn(a) {
  if (!a) return "";
  const [t, v] = a;
  if (t === "toy") return `<button class="btn ghost sm" data-nft="${v}">${v === "breathe" ? "Breathe with me" : "Bubble wrap"}</button>`;
  if (t === "guide") return `<button class="btn ghost sm" data-nfg="${v}">Open guide</button>`;
  if (t === "fit") return `<button class="btn ghost sm" data-nfx="${v}">${v === "yoga" ? "Gentle stretches" : "Balance moves"}</button>`;
  return "";
}
function sayIt(x) {
  const P = guess(x), f = x.feel.filter((k) => k !== "dunno"), t = x.t || {}, out = [];
  const where = x.where.length ? `my ${andL(x.where.map((w) => WS[w]))}` : "my skin";
  if (f.length) out.push(`${where[0].toUpperCase() + where.slice(1)} ${x.where.length === 1 && !["feet", "legs", "arms"].includes(x.where[0]) ? "feels" : "feel"} ${andL(f.map((k) => k === "muff" ? "muffled" : k === "touch" ? "painful to light touch" : k === "urge" ? "like they need to move" : FS[k]))}.`);
  if (f.includes("muff")) out.push("The muffled part feels like a thin layer between my skin and the world.");
  if (t.brush === "less") out.push("A soft touch feels weaker there than on normal skin.");
  if (t.brush === "hurt") out.push("A soft touch there hurts.");
  if (t.cool === "less") out.push("Cool feels less cold there.");
  if (t.cool === "hurt") out.push("Cool hurts there.");
  if (rlsCount(x) === 4) out.push("I get an urge to move my legs that starts at rest, eases when I move, and is worse at night.");
  if (x.dur) out.push(`It's been ${{ new: "going on since today or yesterday", days: "going on a few days", weeks: "going on for weeks", months: "going on for months or longer", onoff: "coming and going" }[x.dur]}.`);
  if (x.both === "stops") out.push("It's stopping me doing things or sleeping.");
  if (x.heat === "y") out.push("It's worse when I'm hot.");
  const terms = [...new Set([...f.map((k) => FD[k]).filter(Boolean), ...P.map((k) => PAT[k].term).filter(Boolean)])].slice(0, 5);
  return out.join(" ") + (terms.length ? ` (Doctor words: ${terms.join("; ")}.)` : "");
}
function vPlan() {
  const P = guess(d), main = P.filter((k) => k !== "general" || P.length === 1), n = dn4(d), say = sayIt(d);
  const sum = [d.where.length ? `Where: ${andL(d.where.map((w) => WS[w]))}` : "", d.feel.filter((x) => x !== "dunno").length ? `Feels: ${andL(d.feel.filter((x) => x !== "dunno").map((x) => FS[x]))}` : ""].filter(Boolean).join(" · ");
  const warn = [d.dur === "new" ? `<p class="pf-warn"><b>New since today or yesterday?</b> If it lasts past a day, call your neurologist. New MS symptoms that stick around can be a relapse.</p>` : "",
    d.heat === "y" ? `<p class="pf-warn nf-note"><b>Worse when you're hot.</b> Heat turns up old MS symptoms for a while, and cooling down usually turns them back down. That isn't new damage.</p>` : ""].join("");
  const n1 = main.length === 1, card = (k, i) => { const K = PAT[k];
    return `<section class="pf-wrap nf-pat"><p class="eyebrow">${n1 ? "Best fit" : `Fits what you said · ${i + 1} of ${main.length}`}</p><h2>${esc(K.n)}</h2>${K.term ? `<p class="muted sm">Doctor word: ${esc(K.term)}</p>` : ""}<p>${esc(K.what)}</p>
      ${k === "nerve" ? `<p class="muted sm">You marked ${n} of the 10 signs on the DN4, a short nerve pain questionnaire doctors use. 4 or more points toward nerve pain, but two of the signs need a pin test at the office.${d.feel.includes("shock") ? " If zaps run down your back or limbs when you bend your head forward, that's called Lhermitte's sign. Common in MS. Mention it at your next visit." : ""}</p>` : ""}
      ${k === "nerve" && d.t.press === "better" ? `<p class="muted sm">Your firm press test helped. Start with that one.</p>` : ""}
      <h3 class="nf-h3">Try these</h3><ol class="nf-steps">${K.steps.map(([t, s, a]) => `<li><b>${esc(t)}</b>${s ? ` <span class="muted sm">${esc(s)}</span>` : ""}${a ? `<div>${actBtn(a)}</div>` : ""}</li>`).join("")}</ol>
      ${K.doc ? `<p class="nf-doc"><b>For your doctor:</b> ${esc(K.doc)}</p>` : ""}</section>`; };
  return `<section class="list-h pf-h"><div><p class="eyebrow">Nerve and skin check · what it might be</p><h1>${main.length > 1 ? "A few things going on" : esc(PAT[main[0]].n)}</h1>${sum ? `<p class="muted sm">${esc(sum)}</p>` : ""}</div></section>
    ${warn}${main.map(card).join("")}
    ${say ? `<section class="pf-wrap pf-doc"><h2>Say it like this</h2><p class="muted sm">Copy this into a message, or read it out at your visit.</p><p class="nf-say" id="nf-say">${esc(say)}</p><div class="cta-row"><button class="btn ghost sm" data-nf="copy">Copy</button></div></section>` : ""}
    <section class="pf-wrap pf-call"><h2>When to call</h2><p>New, spreading, or worse for more than a day: your neurologist, today. A wound you didn't feel: your doctor, today. Sudden one-sided numbness or weakness, numbness between the legs, or losing bladder or bowel control: 911.</p><div class="cta-row"><a class="btn sos sm" href="tel:911">Call 911</a></div></section>
    <details class="pf-why nf-src"><summary>Where this comes from</summary><ul>${SRC.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></details>
    <div class="pf-nav">${d.saved ? `<button class="btn primary lg" data-nf="done">Done</button>` : `<button class="btn ghost" data-nf="back">Back</button><button class="btn primary lg" data-nf="save">Save to my doctor summary</button>`}</div>
    <p class="muted fine">Saved on this phone only. A guess to help you talk to your doctor, not a diagnosis.</p>`;
}

function view() {
  if (!d) start();
  if (d.flag) return vFlag();
  return { safe: vSafe, where: vWhere, feel: vFeel, test: vTest, rls: vRls, when: vWhen, plan: vPlan }[d.step]();
}
function toggle(arr, k) { const i = arr.indexOf(k); if (i >= 0) arr.splice(i, 1); else arr.push(k); }
function bind(m) {
  const re = () => { H.render(); window.scrollTo(0, 0); };
  const tog = (attr, arr, excl) => $$(`[data-${attr}]`, m).forEach((b) => b.onclick = () => {
    const k = b.getAttribute("data-" + attr); toggle(arr, k);
    if (excl && k === excl && arr.includes(k)) arr.splice(0, arr.length, k); else if (excl && k !== excl) { const j = arr.indexOf(excl); if (j >= 0) arr.splice(j, 1); }
    $$(`[data-${attr}]`, m).forEach((x) => { const on = arr.includes(x.getAttribute("data-" + attr)); x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
  });
  tog("nfw", d.where); tog("nfe", d.feel, "dunno");
  $$("[data-nfr]", m).forEach((b) => b.onclick = () => {
    const g = b.dataset.nfr, v = b.dataset.v, T = TESTS.some((x) => x[0] === g) ? d.t : RLSQ.some((x) => x[0] === g) ? d.r : null;
    const cur = T ? T[g] : d[g], nv = cur === v ? undefined : v;
    if (T) { if (nv) T[g] = nv; else delete T[g]; } else d[g] = nv || null;
    $$(`[data-nfr="${g}"]`, m).forEach((x) => { const on = x.dataset.v === nv; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
    const nx = $('[data-nf="next"]', m); if (nx && d.step === "test") nx.textContent = Object.keys(d.t).length ? "Next" : "Skip";
  });
  $$("[data-nff]", m).forEach((b) => b.onclick = () => { d.flag = b.dataset.nff; logFlag(d.flag); re(); });
  $$("[data-nft]", m).forEach((b) => b.onclick = () => H.toy(b.dataset.nft));
  $$("[data-nfg]", m).forEach((b) => b.onclick = () => H.guide(b.dataset.nfg));
  $$("[data-nfx]", m).forEach((b) => b.onclick = () => H.fit(b.dataset.nfx));
  $$("[data-nf]", m).forEach((b) => b.onclick = () => {
    const a = b.dataset.nf, L = steps(), i = L.indexOf(d.step);
    if (a === "next") { d.step = L[Math.min(L.length - 1, i + 1)]; return re(); }
    if (a === "back") return back() || H.back();
    if (a === "unflag") { d.flag = null; return re(); }
    if (a === "goon") { d.flag = null; d.okFlag = true; d.step = "where"; return re(); }
    if (a === "copy") { const t = $("#nf-say", m)?.textContent || ""; (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => toast("Copied."), () => toast("Couldn't copy. Press and hold the text to select it.")); return; }
    if (a === "save") return saveIt();
    if (a === "done") { d = null; H.back(); }
  });
}
function trim() { const L = log(); if (L.length > NS_MAX) L.splice(0, L.length - NS_MAX); }
function logFlag(f) { log().push({ d: isoOff(0), at: Date.now(), flag: f }); trim(); save(); }
function saveIt() {
  const e = { d: isoOff(0), at: Date.now(), where: d.where.slice(), feel: d.feel.slice(), t: { ...d.t }, r: { ...d.r }, k: guess(d) };
  if (d.dur) e.dur = d.dur; if (d.both) e.both = d.both; if (d.heat) e.heat = d.heat;
  log().push(e); trim(); save(); d.saved = true;
  toast("Saved. It shows up in your doctor summary under Health."); H.render();
}

// ---- Health tab row and doctor summary ----
function row() {
  const n = log().filter((e) => !e.flag && e.d >= isoOff(-6)).length;
  return `<div class="hb-row"><div><b>Nerve and skin check</b><p class="muted sm">Numb, muffled, tingling, burning, zaps, touch that hurts, restless legs. Sorts it and gives things to try.${n ? ` ${n} this week.` : ""}</p></div><button class="btn ghost" data-go-nf>Check</button></div>`;
}
const btn = (cls = "ghost") => `<button class="btn ${cls}" data-go-nf>Nerve and skin check</button>`;
function lines(from) {
  const E = log().filter((e) => !e.flag && e.d >= from), F = log().filter((e) => e.flag && e.d >= from);
  if (!E.length && !F.length) return [];
  const cnt = (get, map) => { const c = {}; E.forEach((e) => get(e).forEach((k) => c[k] = (c[k] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => `${map[k] || k} ${n}`).join(", "); };
  const PN = Object.fromEntries(Object.entries(PAT).map(([k, v]) => [k, v.n.toLowerCase()]));
  const tst = (k, lab) => { const T = E.filter((e) => e.t?.[k]); if (!T.length) return ""; const c = cnt((e) => e.t?.[k] ? [e.t[k]] : [], { hurt: "hurt", less: "weaker", same: "same", better: "better", worse: "worse" }); return `${lab}: ${c}`; };
  const R = E.filter((e) => ["q1", "q2", "q3", "q4"].some((q) => e.r?.[q]));
  const bits = E.length ? [`Nerve and skin check (self-reported) uses: ${E.length}.`, `Areas: ${cnt((e) => e.where || [], WS) || "not marked"}.`, `Described as: ${cnt((e) => (e.feel || []).filter((k) => k !== "dunno"), FS) || "no words"}.`,
    (() => { const x = [tst("brush", "Soft brush vs normal skin"), tst("cool", "Cool spoon"), tst("press", "Firm press")].filter(Boolean).join("; "); return x ? x + "." : ""; })(),
    R.length ? `Restless legs questions: all 4 met on ${R.filter((e) => rlsCount(e) === 4).length} of ${R.length} checks.` : "",
    E.some((e) => e.heat === "y") ? `Worse with heat: ${E.filter((e) => e.heat === "y").length} of ${E.length}.` : "",
    `Patterns: ${cnt((e) => e.k || [], PN)}.`].filter(Boolean).join(" ") : "";
  return [bits, F.length ? `Nerve and skin check safety flags tapped: ${F.length} (${[...new Set(F.map((e) => e.flag))].join(", ")}).` : ""].filter(Boolean);
}
const qa = { guess, sayIt, dn4, start: (o) => start(o), get: () => d };
return { view, bind, start, back, row, btn, lines, guess, qa };
};
