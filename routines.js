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

const GRP = [["am", "Morning"], ["food", "Food and water"], ["body", "Body care"], ["meds", "Meds"], ["home", "Home"], ["eve", "Evening"], ["money", "Money workout"]];
// key, group, title, time, minutes, effort, category, guide, tracker, days (null = every day), steps, importance
// Which built-in tracker each routine feeds when checked off (meds, water, and the like use trk instead)
const AK = { bed: "tidy", tidy: "tidy", dishes: "tidy", trash: "tidy", laundry: "tidy", sheets: "tidy", counters: "tidy" };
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
  ["counters", "home", "Clear the counters", "20:00", 5, 1, "home", "carekitchen", null, null, "Kitchen counter: dishes to the sink, wipe the crumbs\nBathroom counter: put things back, quick wipe\nOne of the two counts"],
  ["sheets", "home", "Change the sheets", "11:00", 15, 2, "home", "carelaundry", null, [6], "Strip it\nWash hot if they're cotton\nSecond set means no waiting"],
  ["tomorrow", "eve", "Set up tomorrow", "20:30", 10, 1, "selfcare", "coachevening", null, null, "Clothes out\nMeds where you'll see them\nWrite down the first thing"],
  ["teethpm", "eve", "Brush teeth: night", "21:00", 4, 1, "selfcare", "careteeth", "teeth", null, "Pea of fluoride toothpaste\nTwo minutes, sitting is fine\nSpit, don't rinse"],
  ["charge", "eve", "Plug in your phone", "21:15", 2, 1, "home", null, null, null, "Phone, cane light, anything else that needs it"],
  ["bedtime", "eve", "Get ready for bed", "21:30", 15, 1, "selfcare", "sleep", "bed", null, "Meds if they're due\nTeeth\nPhone across the room"],
].map(([k, g, title, at, mins, eff, cat, guide, trk, dow, steps, imp]) => ({ k, g, title, at, mins, eff, cat, guide, trk, dow, steps, imp: imp || 2, ak: AK[k] ?? null }));
/* v188 cleaning schedule: one area a day, plus monthly, every few months, and one bigger job per month of the year.
   Built from a popular printable weekly chart, trimmed to one entry per day, with the daily stuff left to the Home group. */
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const CGRP = [["cw", "One area a day", "One short entry per weekday. Do one step or all of them. Sunday is off."], ["cw3", "Three area days", "Small place: Monday, Wednesday, and Saturday. Sunday is off."], ["cm", "Once a month", "Spread across the month so they don't land together."], ["cs", "Every few months", ""], ["cy", "One bigger job a month", "A different one each month of the year. Skip any that don't fit your place."]];
const CLEAN = [
  ["cmon", "cw", "Monday: living room and bedroom", 10, 20, 1, [1], "Clear the walkways and hallway\nDust the living room, top to bottom\nDust the bedroom\nPut things back on one bedroom surface\nStart the grocery list", "Any one step counts\nAn extension duster saves reaching and bending\nSort from a chair: bring the stuff to you", "mess"],
  ["ctue", "cw", "Tuesday: bathroom", 10, 20, 2, [2], "Fan on, spray the toilet, sink, and shower, let it sit\nMirror and sink\nToilet, brush inside last\nShower and tub\nSweep the floor", "Any one step counts\nLet the spray soak while you sit for 5 minutes\nLong-handled scrubber and brush, a shower stool for the tub", "cleanbath"],
  ["cwed", "cw", "Wednesday: kitchen", 10, 20, 2, [3], "Microwave: lemon water steam, then wipe\nStovetop\nFronts and handles of the fridge and appliances\nKitchen sink\nSweep or Swiffer the floor", "Any one step counts\nA tall stool at the counter\nJust the stovetop is a full win", "cleankitchen"],
  ["cthu", "cw", "Thursday: fridge and the little stuff", 10, 15, 1, [4], "Toss old leftovers and anything past its date\nWipe the remotes, phone, and light switches\nWater the plants\nPut things back in the living room\nCar: trash and cups out", "Any one step counts\nDo the wiping sitting down: bring the remotes and phone to you", "cleankitchen"],
  ["cfri", "cw", "Friday: surfaces and cupboards", 10, 15, 1, [5], "Wipe the counters and table\nWipe down the furniture\nOne cupboard or one pantry shelf\nCatch up on anything you missed this week", "Any one step counts\nCatch-up is optional. Missing a day is normal", "cleanlow"],
  ["csat", "cw", "Saturday: towels and rugs", 10, 20, 2, [6], "Wash the towels and bath mat\nVacuum the rugs\nCarry out the storage or donate pile\nSheets and laundry have their own entries in Home", "Any one step counts\nA cordless stick vacuum is lighter than an upright", "carelaundry"],
  ["csm1", "cw3", "Kitchen and bathroom", 10, 20, 2, [1], "Bathroom: spray, let it sit, mirror, sink, toilet, shower\nKitchen: microwave, stovetop, handles, sink\nOne floor sweep for both", "Any one step counts\nBathroom one week, kitchen the next is fine too", "cleansmall"],
  ["csm2", "cw3", "Living and sleeping space", 10, 15, 1, [3], "Clear the walkways\nDust top to bottom\nPut things back\nWipe the remotes, phone, and switches\nToss old leftovers in the fridge", "Any one step counts\nAn extension duster saves reaching", "cleansmall"],
  ["csm3", "cw3", "Laundry, rugs, and catch-up", 10, 20, 2, [6], "Towels and bath mat\nVacuum or shake the rugs\nStorage or donate pile out\nAnything you missed this week", "Any one step counts\nShaking a small rug outside beats hauling a vacuum", "cleansmall"],
  ["cfridge", "cm", "Clean out the fridge", 10, 20, 2, 30, 3, "One shelf at a time: out, toss, wipe, back in\nDoor shelves\nCrisper drawers", "One shelf counts", "cleankitchen"],
  ["cpantry", "cm", "Clean out the pantry", 10, 15, 1, 30, 10, "Toss what's expired\nOldest stuff to the front\nAdd what's low to the grocery list", "One shelf counts", "cleankitchen"],
  ["cfilter", "cm", "Check the AC filter", 10, 5, 1, 30, 17, "Hold it to the light\nCan't see through it? Swap it\nMost thin filters need a swap every 1 to 3 months, thick ones every 6 to 12\nPets or allergies mean sooner", "", null],
  ["csmoke", "cm", "Test the smoke alarms", 10, 5, 1, 30, 1, "Press and hold the test button on each one\nNo beep? New battery, or replace it if it's 10 years old", "A broom handle reaches the button from the floor\nStep stool with a rail, never a chair", null],
  ["ctouch", "cm", "Wipe switches, doorknobs, and doors", 10, 10, 1, 30, 24, "Disinfecting wipe or a damp cloth\nLight switches\nDoorknobs and cabinet handles\nSmudges on the doors", "", null],
  ["ccloset", "cm", "Declutter one closet", 10, 20, 2, 30, 27, "One shelf or one rod\nDon't wear it, don't love it: donate bag\nBag goes in the car", "Sort sitting on the bed", "cleansmall"],
  ["coven", "cs", "Deep clean the oven and microwave", 10, 30, 2, 90, 14, "Oven: baking soda paste, sit overnight, wipe\nOr the self-clean setting with a window open\nMicrowave: lemon water steam, turntable in the sink", "Paste tonight, wipe tomorrow: two short jobs", "cleankitchen"],
  ["cfans", "cs", "Fans, blinds, and behind the TV", 10, 20, 2, 90, 45, "Ceiling fan blades: old pillowcase over each blade, pull it off\nBlinds: duster or a damp sock on your hand\nBehind the TV and cords", "Extension duster from the floor, no climbing", null],
  ["cwin", "cs", "Wash the windows", 10, 30, 2, 180, 30, "Inside first, one room is fine\nSpray, wipe with a microfiber cloth\nTracks: vacuum hose, then a damp cloth", "One window counts", null],
  ["cporch", "cs", "Porch and outdoor areas", 10, 30, 2, 180, 60, "Sweep it\nCobwebs off with a broom\nPut away what's broken or not used", "", null],
  ["cdecor", "cs", "Refresh one room", 10, 20, 1, 180, 90, "Swap a pillow cover, blanket, or picture\nMove one thing that bugs you", "Purely optional", null],
  ["cy1", "cy", "Wash the walls", 10, 30, 2, 365, 0, "Spot clean: marks by switches, doors, and the trash can\nDamp cloth, a drop of dish soap", "", null],
  ["cy2", "cy", "Clean out the freezer", 10, 20, 2, 365, 1, "Toss freezer-burned and mystery bags\nWipe the shelves\nThick frost? Defrost day, towels on the floor", "", "cleankitchen"],
  ["cy3", "cy", "Reassess your stuff", 10, 30, 2, 365, 2, "One room\nKeep, donate, toss\nDonate bag goes in the car right away", "One drawer counts", "cleansmall"],
  ["cy4", "cy", "Replace burned-out bulbs", 10, 15, 1, 365, 3, "Flip every switch\nWrite down the dead ones\nReplace them", "High ceiling? Ask for help, don't climb", null],
  ["cy5", "cy", "Put away winter things", 10, 30, 2, 365, 4, "Wash heavy blankets and coats first\nBins with a label\nBring the summer stuff out", "", "cleansmall"],
  ["cy6", "cy", "Clean behind the furniture", 10, 30, 3, 365, 5, "Pull it out, vacuum behind and under, push it back\nCheck for lost stuff", "Get help with anything heavy\nA vacuum hose reaches without moving it", null],
  ["cy7", "cy", "Clean the dryer vent", 10, 30, 2, 365, 6, "Unplug the dryer\nVacuum the lint trap slot with a crevice tool\nClear the lint at the outside vent flap\nClean the lint screen every load the rest of the year", "", null],
  ["cy8", "cy", "Wash pillows and the comforter", 10, 20, 2, 365, 7, "Check the tags first\nBig ones may need a laundromat machine\nDry all the way", "", "carelaundry"],
  ["cy9", "cy", "Rotate and vacuum the mattress", 10, 20, 3, 365, 8, "Turn it end to end\nVacuum the top\nWash the mattress cover", "Get help turning it", null],
  ["cy10", "cy", "Smoke alarm batteries and dates", 10, 15, 1, 365, 9, "9-volt or backup batteries: new ones, once a year\nDate's printed on the back. Smoke alarms: replace at 10 years\nCO alarms: check the label, often 5 to 10 years", "", null],
  ["cy11", "cy", "Clean under the fridge and stove", 10, 20, 2, 365, 10, "Pull off the bottom grille if it has one\nCoil brush or vacuum hose for the dust", "Don't pull out anything heavy alone", null],
  ["cy12", "cy", "Dust the light fixtures", 10, 20, 2, 365, 11, "Lights off and cool first\nDuster on each fixture\nWash glass covers you can reach safely", "Extension duster from the floor", null],
].map(([k, g, title, hh, mins, eff, r, x, steps, easy, guide]) => { const wk = Array.isArray(r), it = { k, g, title, at: String(hh).padStart(2, "0") + ":00", mins, eff, cat: "home", guide, trk: null, dow: wk ? r : null, rep: wk ? 1 : r, steps: easy ? steps + "\n\nEasier way:\n" + easy : steps, plain: steps, easy, imp: 1, ak: "tidy" };
  if (!wk) { if (r === 365) it.mon = x; else it.off = x; } return it; });
CAT.push(...CLEAN);
/* v189: the money workout. Four check-ins that pair with the Money tab: a weekly look, a monthly money date, a quarterly raise, a yearly review.
   Same tuple as CLEAN: [k, title, hour, mins, eff, dow-array or repeat days, off days or month index, steps, easier way, guide]. */
const MONEY = [
  ["mwk", "Money minute", 18, 5, 1, [0], 0, "Open Money and update the balance\nLook at safe to spend\nAnything due this week? Mark it paid\nThat's it", "Just opening Money and looking counts", "mondate"],
  ["mdate", "Money date", 19, 30, 2, 30, 5, "Do it together if you share money\nIn Money, tap Money date\nUpdate what you own and what you owe\nTalk through the five questions\nPick one step for this month", "One phone, on the couch\nSkip any question. Numbers first, talk another night is fine", "mondate"],
  ["mqtr", "Raise the rate", 19, 15, 1, 90, 45, "Raise automatic saving or retirement by 1%\nCancel one subscription nobody uses\nCheck fund fees (the expense ratio). Lower is better", "Any one of these counts", "monrich"],
  ["myr", "Money year check", 19, 45, 2, 365, 0, "Free credit reports at AnnualCreditReport.com\nShop the car and home insurance\nCheck the beneficiaries on retirement accounts and life insurance\nPlan this year's IRA contributions (due by Tax Day next year)\nOn benefits? Report income or savings changes they ask about\nUpdate this year's bill and income amounts in Money", "Split it over a few nights\nOne item a week in January works too", "monrich"],
].map(([k, title, hh, mins, eff, r, x, steps, easy, guide]) => { const wk = Array.isArray(r), it = { k, g: "money", title, at: String(hh).padStart(2, "0") + ":00", mins, eff, cat: "money", guide, trk: null, dow: wk ? r : null, rep: wk ? 1 : r, steps: easy ? steps + "\n\nEasier way:\n" + easy : steps, plain: steps, easy, imp: 2, ak: null };
  if (!wk) { if (r === 365) it.mon = x; else it.off = x; } return it; });
CAT.push(...MONEY);
const MONEY_K = MONEY.map((x) => x.k);
const REPN = { 30: "Once a month", 90: "Every 3 months", 180: "Every 6 months" };
const repTxt = (it) => it.mon != null ? "Every " + MON[it.mon] : REPN[it.rep] || "Repeats";
const dShort = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: "short", day: "numeric" }); };
// first date for a monthly-or-longer entry: its month of the year, or a few days out so they spread
function firstRep(it) {
  if (it.mon != null) { const n = new Date(); if (n.getMonth() === it.mon) return H.isoOff(0); let y = n.getFullYear(); if (it.mon < n.getMonth()) y++; return new Date(y, it.mon, 1).toLocaleDateString("en-CA"); }
  return H.isoOff(it.off || 0);
}
const PACKS = [
  ["floor", "Just the floor", "The six that matter most on a bad day.", ["medsam", "teetham", "breakfast", "wateram", "teethpm", "bedtime"]],
  ["full", "A full day", "Meals, water, dressed, shower, dishes, and the floor.", ["up", "medsam", "teetham", "dress", "breakfast", "wateram", "lunch", "watermid", "dinner", "shower", "dishes", "tomorrow", "teethpm", "bedtime"]],
];
// Guide page button: guide id -> the entries it turns on
const GUIDE_RT = { mondate: ["mwk", "mdate", "mqtr", "myr"], monrich: ["mqtr", "myr"], careteeth: ["teetham", "teethpm"], caremeds: ["medsam"], careeat: ["breakfast", "lunch", "dinner"], carewater: ["wateram", "watermid"], carebathe: ["shower"], caredress: ["dress"], caregroom: ["groom"], caretoilet: ["toilet"], carekitchen: ["dishes"], carelaundry: ["laundry"], cleanbath: ["ctue"], cleankitchen: ["cwed"], cleanlow: ["tidy"], coachmorning: ["up"], coachevening: ["tomorrow"], sleep: ["bedtime"], mess: ["tidy"] };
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
const restOn = (t, iso) => (t.log || []).some((a) => a.a === "rest" && a.d === iso);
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
  const long = (it.rep || 1) > 1;
  return H.newTask({ title: it.title, cat: it.cat, mins: it.mins, eff: it.eff, imp: it.imp, rep: it.rep || 1, at: it.at, due: long ? firstRep(it) : firstDue(it.at, it.dow), rt: it.k, rtOn: today(), notes: it.steps || "",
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
const todays = () => tasks().filter((t) => (dowOk(t, today()) && (t.due === today() || doneOn(t, today()))) || restOn(t, today())).sort((a, b) => minsOf(a.at) - minsOf(b.at));
const missed = (t) => !!t.rt && !t.done && t.due === today() && !restOn(t, today()) && !!t.at && !doneOn(t, today()) && nowMin() - minsOf(t.at) > MISS_MIN;
// Missed days roll forward to the next scheduled day, quietly, so nothing piles up as "overdue".
function tidy() {
  let ch = false; const td = today();
  for (const t of tasks()) {
    if (t.rep > 1) { if (t.due && t.due < td) { (t.log ||= []).push({ a: "miss", at: Date.now(), d: t.due }); const [y, m, d] = t.due.split("-").map(Number); let k = 1, x; do x = new Date(y, m - 1, d + 7 * k++).toLocaleDateString("en-CA"); while (x < td); t.due = x; ch = true; } continue; } // monthly and longer: missed comes back a week later
    if (t.due && t.due < td) { (t.log ||= []).push({ a: "miss", at: Date.now(), d: t.due }); t.due = firstDue(t.at, t.dow, true); ch = true; }
    if (t.due === td && !dowOk(t, td)) { t.due = firstDue(t.at, t.dow, true); ch = true; }
  }
  if (ch) H.save();
}
function record(t, n = 7) { // [done, scheduled] over the last n days since it was turned on
  let d = 0, s = 0; const on = t.rtOn || dOf(t.created);
  for (let i = n - 1; i >= 0; i--) { const iso = H.isoOff(-i); if (iso < on || !dowOk(t, iso) || restOn(t, iso)) continue; const did = doneOn(t, iso); if (i === 0 && !did) continue; s++; if (did) d++; }
  return [d, s];
}
function done(t) { H.complete(t); }
/* v188 Not today: rests a routine for today. It isn't a miss, it doesn't count against the record, and it comes back
   on its next day (a week later for monthly and longer jobs). */
function nextAfter(t) {
  if (t.rep > 1) return H.isoOff(7);
  for (let i = 1; i < 9; i++) { const iso = H.isoOff(i); if (dowOk(t, iso)) return iso; } return H.isoOff(1);
}
function rest(t, quiet) {
  if (!t || restOn(t, today()) || doneOn(t, today())) return false;
  (t.log ||= []).push({ a: "rest", at: Date.now(), d: today() }); t.due = nextAfter(t);
  if (!quiet) { H.save(); H.render(); H.toast(`Not today. Back ${t.due === H.isoOff(1) ? "tomorrow" : dShort(t.due)}.`, () => unrest(t)); }
  return true;
}
function unrest(t) { const L = t.log || [], i = L.findIndex((a) => a.a === "rest" && a.d === today()); if (i < 0) return; L.splice(i, 1); t.due = today(); H.save(); H.render(); }
// Rough day rests the chores. Meds, food, water, teeth, bed, and pet care stay on.
const roughOk = (t) => { if (!t.rt || t.imp >= 3) return false; if (/^p:/.test(t.rt)) return /:(walk|habitat|tank)$/.test(t.rt); return (t.cat === "home" || t.cat === "money") && t.rt !== "bed"; };
const roughList = () => todays().filter((t) => roughOk(t) && !doneOn(t, today()) && !restOn(t, today()));
function rough() {
  const L = roughList(); L.forEach((t) => rest(t, true)); R().rough = today(); H.save(); H.render();
  H.toast(L.length ? `Rough day. ${L.length} chore${L.length === 1 ? "" : "s"} resting. Meds, food, and pets stay on.` : "Rough day. Nothing to rest right now.", () => { L.forEach(unrest); R().rough = null; H.save(); H.render(); });
}
const roughBtn = () => R().rough === today() ? `<span class="muted sm rt-rough-on">Rough day: chores resting</span>` : roughList().length ? `<button class="btn ghost sm" data-rt-rough title="Rests today's chores. Meds, food, and pets stay on.">Rough day</button>` : "";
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
function startOf(t) { const iso = t.rep > 1 && t.due ? t.due : firstDue(t.at, t.dow, false), [y, m, d] = iso.split("-").map(Number), [hh, mm] = (t.at || "09:00").split(":").map(Number); const x = new Date(y, m - 1, d, hh, mm); if (x < Date.now()) x.setDate(x.getDate() + 1); return x; }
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
  if (restOn(t, today())) return `<span class="muted sm">Resting today</span><button class="btn ghost sm" data-rt-unrest="${t.id}">Undo</button>`;
  if (!dowOk(t, today()) || t.due !== today()) return `<span class="muted sm">Not today</span>`;
  return `<button class="btn ghost sm rt-nt" data-rt-rest="${t.id}">Not today</button><button class="btn primary sm" data-rt-done="${t.id}">${missed(t) ? "Did it" : "Done"}</button>`;
}
function todayList(L) {
  return `<ul class="rt-today">${L.map((t) => `<li class="${doneOn(t, today()) ? "ok" : restOn(t, today()) ? "rest" : missed(t) ? "miss" : ""}"><span class="rt-at">${esc(H.fmtAt(t.at))}</span><button class="rt-tt" data-rt-ed="${esc(t.rt)}">${esc(t.title)}</button><span class="rt-st">${rowState(t)}</span></li>`).join("")}</ul>`;
}
function entry(it) {
  const t = taskOf(it.k), on = !!t, at = on ? t.at : it.at, dow = on ? t.dow : it.dow;
  const rec = on ? record(t) : null, cs = on ? calState(t) : "";
  const long = (it.rep || 1) > 1;
  const meta = (long ? [repTxt(it), on && t.due ? "Next " + dShort(t.due) : "", cs === "on" ? "On your calendar" : ""] : [H.fmtAt(at), daysTxt(dow), on && rec[1] ? `${rec[0]} of last ${rec[1]} days` : "", cs === "on" ? "On your calendar" : cs === "old" ? "Time changed, update your calendar" : ""]).filter(Boolean);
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
    ${L.length ? `<section class="pn-wrap rt-tw"><h2>Today <span class="muted sm">${dn} of ${L.length} done</span>${roughBtn()}</h2>${todayList(L)}</section>` : ""}
    ${packs}
    ${GRP.map(([g, h]) => `<section class="rt-g"><h3>${h}</h3><ul class="rt-es">${CAT.filter((x) => x.g === g).map(entry).join("")}</ul></section>`).join("")}
    ${cleanView()}
    <section class="rt-g rt-pets"><h3>Pets</h3><p class="muted sm">Feeding, water, walks, litter, and tanks. Checking one off shows the time, so nobody feeds twice.</p></section>${pets}${petForm}
    ${T.length ? `<section class="share-box rt-cal"><div><h2>Reminders</h2><p class="muted sm">A web app can't buzz your phone, so your calendar does it. ${onCal ? `${onCal} of ${T.length} on your calendar.` : "Add them once and they repeat on their own."}${old.length ? ` <b class="rt-warn">Update ${old.length === 1 ? esc(old[0].title) : old.length + " of them"}: the time changed.</b>` : ""}</p></div>
      <div class="cta-row">${H.IS_ANDROID ? `<button class="btn primary" id="rt-calgo">Add to calendar, one at a time</button><a class="btn ghost" id="rt-ics" href="#" download="next-move-routines.ics">One calendar file</a>` : `<a class="btn primary" id="rt-ics" href="#" download="next-move-routines.ics">Put them on my calendar</a><button class="btn ghost" id="rt-calgo">One at a time</button>`}</div></section>` : ""}
    <section class="share-box"><div><h2>Trackers</h2><p class="muted sm">Checking off meds, meals, water, teeth, a shower, waking up, or bedtime also logs it in Trackers${H.trkOn() ? "" : " (turn Trackers on to see it)"}. The doctor summary in How you've been counts the rest, like "Got dressed 10 of 14 days."</p></div><button class="btn ghost" data-go-trk>Trackers</button></section>
    <p class="muted fine">Not medical advice. Times are a starting point. Change any of them to fit your day.</p>`;
}
function cleanView() {
  const small = !!R().small, n = CLEAN.filter((x) => taskOf(x.k)).length;
  return `<details class="fold rt-clean"${n || cleanOpen ? " open" : ""}><summary><b>Cleaning schedule</b><span class="muted sm">One area a day, plus monthly and yearly jobs. ${n ? `${n} on.` : "All off until you pick."}</span></summary>
    <div class="rt-small"><label><input type="checkbox" role="switch" class="rt-sw" data-rt-small ${small ? "checked" : ""}><span><b>Small place</b><span class="muted sm">Three area days instead of six, for a tiny house, studio, or RV.</span></span></label><button class="btn ghost sm" data-guide="cleansmall">Small-space guide</button></div>
    ${CGRP.filter(([g]) => g !== (small ? "cw" : "cw3")).map(([g, h, d]) => { const L = CLEAN.filter((x) => x.g === g), on = L.filter((x) => taskOf(x.k)).length; return `<section class="rt-g"><div class="rt-gh"><h3>${h}</h3><button class="btn ghost sm" data-rt-all="${g}">${on === L.length ? "Turn all off" : "Turn all on"}</button></div>${d ? `<p class="muted sm">${d}</p>` : ""}<ul class="rt-es">${L.map(entry).join("")}</ul></section>`; }).join("")}
    <div class="cta-row"><button class="btn ghost sm" data-guide="cleanlow">Cleaning on a low-energy day</button><button class="btn ghost sm" data-guide="cleanbath">Bathroom quick clean</button><button class="btn ghost sm" data-guide="cleankitchen">Kitchen quick clean</button></div>
    <p class="muted fine">Based on a popular printable weekly chart, with ideas from <a href="https://cleanmama.com/complete-clean-mama-cleaning-schedule/" target="_blank" rel="noopener">Clean Mama</a> (one focus a day, Sunday off) and KC Davis's <a href="https://www.npr.org/2023/05/20/1177366786/how-to-clean-when-you-dont-have-the-energy" target="_blank" rel="noopener">Five Things</a> idea: care tasks are functional, not moral. Smoke alarm and filter timing from the <a href="https://www.usfa.fema.gov/prevention/home-fires/prepare-for-fire/smoke-alarms/" target="_blank" rel="noopener">U.S. Fire Administration</a> and <a href="https://www.carrier.com/us/en/residential/hvac-resources/air-conditioners/how-often-to-change-air-filter/" target="_blank" rel="noopener">Carrier</a>.</p></details>`;
}
let cleanOpen = false;
// Small place: swap the six area days for three, carrying over whether you had them on
function setSmall(on) {
  const from = on ? "cw" : "cw3", to = on ? "cw3" : "cw", had = CLEAN.filter((x) => x.g === from && taskOf(x.k));
  R().small = on; cleanOpen = true;
  if (had.length) { const gone = had.map((x) => taskOf(x.k)); S().tasks = S().tasks.filter((t) => !gone.includes(t)); CLEAN.filter((x) => x.g === to).forEach((x) => turnOn(x.k, true)); }
  H.save(); H.render(); H.toast(on ? `Small place on: three area days${had.length ? ", switched over" : ""}.` : `Six area days${had.length ? ", switched over" : ""}.`);
}
function bView(m) {
  const cf = $(".rt-clean", m); if (cf) cf.ontoggle = () => { cleanOpen = cf.open; };
  const sm = $("[data-rt-small]", m); if (sm) sm.onchange = () => setSmall(sm.checked);
  $$("[data-rt-all]", m).forEach((b) => b.onclick = () => { const L = CLEAN.filter((x) => x.g === b.dataset.rtAll); cleanOpen = true;
    if (L.every((x) => taskOf(x.k))) { const gone = L.map((x) => taskOf(x.k)); S().tasks = S().tasks.filter((t) => !gone.includes(t)); H.save(); H.render(); H.toast(`${gone.length} off.`, () => { S().tasks.push(...gone); H.save(); H.render(); }); }
    else { L.forEach((x) => turnOn(x.k, true)); H.save(); H.render(); H.toast(`${L.length} on. Missed ones just come back later.`); } });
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
  $$("[data-rt-rest]", m).forEach((b) => b.onclick = () => rest(S().tasks.find((x) => x.id === b.dataset.rtRest)));
  $$("[data-rt-unrest]", m).forEach((b) => b.onclick = () => { const t = S().tasks.find((x) => x.id === b.dataset.rtUnrest); if (t) unrest(t); });
  $$("[data-rt-rough]", m).forEach((b) => b.onclick = rough);
  $$("[data-rt-smallgo]", m).forEach((b) => b.onclick = () => { cleanOpen = true; if (!R().small) setSmall(true); H.go("rt"); });
  $$("[data-rt-ed]", m).forEach((b) => b.onclick = () => edit(b.dataset.rtEd));
  $$("[data-go-rt]", m).forEach((b) => b.onclick = () => H.go("rt"));
  $$("[data-rt-offno]", m).forEach((b) => b.onclick = () => { R().offerNo = 1; H.save(); H.render(); });
  $$("[data-rt-g]", m).forEach((b) => b.onclick = () => { const ks = GUIDE_RT[b.dataset.rtG] || []; ks.forEach((k) => turnOn(k, true)); H.save(); H.render(); H.toast(`On your daily routine: ${ks.map((k) => item(k).title).join(", ")}.`); });
}

/* ---- one entry: time, days, reminder ---- */
let ED = null;
function edit(k) {
  const it = item(k); if (!it) return; const t = taskOf(k);
  ED = { k, at: t ? t.at : it.at, dow: [...((t ? t.dow : it.dow) || [])], title: t ? t.title : it.title, long: (it.rep || 1) > 1, due: t ? t.due : firstRep(it) };
  const rec = t ? record(t, 14) : null, cs = t ? calState(t) : "";
  $("#rte-h").textContent = ED.title;
  $("#rte-b").innerHTML = `<label class="fld"><span>Name</span><input id="rte-t" maxlength="80" value="${esc(ED.title)}"></label>
    <label class="fld"><span>Time</span><input type="time" id="rte-at" value="${esc(ED.at || "09:00")}"></label>
    ${ED.long ? `<label class="fld"><span>Next one (${esc(repTxt(it).toLowerCase())})</span><input type="date" id="rte-due" min="${today()}" value="${esc(ED.due || today())}"></label>${it.plain ? `<p class="muted sm">${esc(it.plain).replace(/\n/g, " · ")}</p>${it.easy ? `<details class="fold rt-easy"><summary><b>Easier way</b></summary><p class="muted sm">${esc(it.easy).replace(/\n/g, " · ")}</p></details>` : ""}` : ""}` : `<div class="fld"><span>Days</span><div class="chips" id="rte-d" aria-label="Days"></div></div>`}
    ${t && ED.long ? "" : t ? `<p class="muted sm">${rec[1] ? `Done ${rec[0]} of the last ${rec[1]} days it was on.` : "Just turned on."}${cs === "on" ? " On your calendar." : cs === "old" ? ` <b class="rt-warn">Time or days changed since you put it on your calendar.</b>` : ""}</p>` : `<p class="muted sm">Off right now. Save turns it on.</p>`}
    <div class="cta-row">${gOk(it.guide) ? `<button type="button" class="btn ghost sm" id="rte-g">Open guide</button>` : ""}${t ? `<button type="button" class="btn ghost sm" id="rte-rem">${cs === "old" ? "Update calendar reminder" : "Remind me on my calendar"}</button>` : ""}</div>`;
  $("#rte-f").innerHTML = `${t ? `<button type="button" class="btn ghost" id="rte-off">Turn off</button>` : ""}<button class="btn primary" type="submit">${t ? "Save" : "Turn on"}</button>`;
  if (!ED.long) edChips();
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
  if (ED.long) { const d = $("#rte-due")?.value; t.title = title; t.at = at; if (d && d >= today()) t.due = d; H.save(); return; }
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
  const dn = L.filter((t) => doneOn(t, today())), open = L.filter((t) => !doneOn(t, today()) && !restOn(t, today()) && !missed(t)), miss = L.filter(missed);
  const next = open.slice(0, 2);
  return `<section class="rt-card" aria-label="Today's routine"><div class="rt-ch"><h2>Routine today</h2><span class="muted sm">${dn.length} of ${L.length} done</span>${roughBtn()}<button class="btn ghost sm" data-go-rt>All</button></div>
    <div class="rt-bar" aria-hidden="true"><i style="width:${Math.round(dn.length / L.length * 100)}%"></i></div>
    ${next.length ? todayList(next) : `<p class="sm">${miss.length ? "Nothing else coming up." : L.some((t) => restOn(t, today())) ? "That's it for today. The rest can wait." : "All done for today. Nice."}</p>`}
    ${miss.length ? `<details class="rt-miss"><summary class="muted sm">Missed earlier (${miss.length})</summary>${todayList(miss)}</details>` : ""}</section>`;
}
function guideBox(id) {
  if (id === "cleansmall") return `<section class="share-box rt-gbox"><div><h2>Small place cleaning schedule</h2><p class="muted sm">Three area days instead of six, in Daily routines.</p></div><button class="btn primary" data-rt-smallgo>${R().small ? "Open it" : "Turn on Small place"}</button></section>`;
  if (id === "carepets") return `<section class="share-box rt-gbox"><div><h2>Pets on your daily routine</h2><p class="muted sm">Feeding times, water, walks, and litter, checked off so nobody feeds twice.</p></div><button class="btn primary" data-go-rt>Set up your pets</button></section>`;
  if (["carestart", "careroutine"].includes(id)) return `<section class="share-box rt-gbox"><div><h2>Daily routines</h2><p class="muted sm">A ready-made list you switch on and off, with times and guides.</p></div><button class="btn primary" data-go-rt>Open Daily routines</button></section>`;
  const ks = GUIDE_RT[id]; if (!ks) return "";
  const on = ks.filter((k) => taskOf(k)).length;
  return `<section class="share-box rt-gbox"><div><h2>${on === ks.length ? "On your daily routine" : "Make it a daily routine"}</h2><p class="muted sm">${ks.map((k) => { const t = taskOf(k), it = item(k); return esc((t || it).title) + ", " + esc(H.fmtAt((t || it).at)); }).join(" · ")}</p></div>${on === ks.length ? `<button class="btn ghost" data-go-rt>Change times</button>` : `<button class="btn primary" data-rt-g="${id}">Turn on</button>`}</section>`;
}
const gCard = () => `<section class="share-box rt-gbox"><div><h2>Daily routines</h2><p class="muted sm">${tasks().length ? `${tasks().length} on. ` : ""}These guides as a list you switch on: teeth, meds, meals, water, shower, chores, pets, bedtime.</p></div><button class="btn primary" data-go-rt>Open</button></section>`;
function lines(from) { // doctor summary: self-care routines without their own tracker
  const out = [], n = Math.round((new Date(today() + "T00:00") - new Date(from + "T00:00")) / 864e5) + 1;
  let D = 0, Sc = 0, Rn = 0;
  for (const t of tasks()) { for (let i = 0; i < n; i++) if (restOn(t, H.isoOff(-i))) Rn++; if (t.rep > 1 || t.cat === "money" || CLEAN.some((x) => x.k === t.rt)) continue; const [d, s] = record(t, n); if (!s) continue; D += d; Sc += s; if (!t.trk && !(t.rt || "").startsWith("p:")) out.push(`${t.title}: ${d} of ${s} days.`); }
  if (!Sc) return [];
  return ["", "Daily routines (self-reported check-offs):", `- All routines together: ${Math.round(D / Sc * 100)}% done (${D} of ${Sc}).`, ...(Rn ? [`- Rested on purpose (Not today or Rough day): ${Rn}, not counted as missed.`] : []), ...out.map((x) => "- " + x)];
}
const listTag = (t) => { const c = calState(t); return c === "on" ? "On your calendar" : c === "old" ? "Calendar time is old" : ""; };
// v141: Walk is on by default for dogs; switch it on once for dogs added before that
const walk141 = () => { const r = R(); if (r.w141) return; r.w141 = true; r.pets.filter((p) => p.kind === "dog").forEach((p) => turnOn(`p:${p.id}:walk`, true)); H.save(); };
const tidyHook = () => { try { walk141(); } catch (_) {} try { tidy(); } catch (_) {} };
const akOf = (t) => { if (!t?.rt) return undefined; const it = item(t.rt); return it ? it.ak ?? null : /^p:/.test(t.rt) ? (/:walk$/.test(t.rt) ? "move" : null) : undefined; };
const moneyOn = () => MONEY_K.filter((k) => taskOf(k)).length;
const moneyAll = (on) => { if (on) MONEY_K.forEach((k) => turnOn(k, true)); else S().tasks = S().tasks.filter((t) => !MONEY_K.includes(t.rt)); H.save(); };
const moneyDue = () => { const t = taskOf("mdate"); return t ? t.due : null; };
return { moneyOn, moneyAll, moneyDue, akOf, rest, restOn, view, bView, todayCard, bindRows, guideBox, gCard, lines, covers, missed, tidy: tidyHook, remKey, calState, listTag, daysTxt, todays, doneOn, tasks, icsAll, startOf };
};
