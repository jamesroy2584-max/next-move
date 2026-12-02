/* Feeling sick? and Wiped out? (v135). Home-nurse style finders that sit next to the Pain finder.
   Same pattern: one question per screen, big buttons, everything skippable, safety check first.
   "sick": safety check, what's going on, a few details, then a nurse plan with steps, what to watch, when to call,
   and an optional sick-day log (fluids, pee, temperature, fever medicine times).
   "tired": safety check, what the tiredness feels like, likely causes, battery level, then a plan and an energy budget.
   Saved on this phone only. Not medical advice. */
window.NMSickFind = function (H) {
"use strict";
const { $, $$, esc, save, toast, isoOff } = H;
const S = () => H.S();
const log = () => (S().sf ||= []);
const dlog = () => (S().sfd ||= []);
const SF_MAX = 300;
const andL = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const NURSE = "Not sure? Call your doctor's after-hours line, or the 24-hour nurse line on the back of your insurance card. Describing it to a nurse is free and fast.";

// ---------- Safety checks. Levels: 911, er (ER now), doc (today), week (this week), neuro, 988 ----------
const SICK_FLAGS = [
  ["breath", "Hard to breathe, short of breath sitting still, or lips or face turning blue or gray", "911"],
  ["chest", "Chest pain or pressure that won't go away", "911"],
  ["confuse", "Confused, very hard to wake up, or had a seizure", "911"],
  ["stroke", "Face drooping, sudden weakness on one side, or slurred speech", "911"],
  ["allergy", "Swollen lips, tongue, or throat, or hives with trouble breathing or feeling faint", "911"],
  ["blood", "Throwing up blood or something like coffee grounds, or black or bloody poop", "911"],
  ["neck", "Fever with a stiff neck, a bad headache, or a new rash", "er"],
  ["belly", "Severe belly pain that won't let up", "er"],
  ["fluids", "Can't keep any fluids down, or haven't peed in 8 hours or more", "doc"],
  ["worse", "Got better, then came back worse with fever or cough", "doc"],
  ["immune", "Fever while on an MS drug that affects your immune system, like an infusion", "doc"],
  ["ms", "New or worse MS symptoms (vision, weakness, numbness, balance) lasting more than a day", "neuro"],
];
const TIRED_FLAGS = [
  ["stroke", "Face drooping, sudden weakness on one side, or slurred speech", "911"],
  ["chest", "Tired with chest pain, shortness of breath, or a racing or skipping heartbeat", "911"],
  ["self", "Thoughts of hurting yourself, or of not wanting to be here", "988"],
  ["faint", "Fainted or nearly fainted", "doc"],
  ["fever", "Exhausted with a fever, or so drowsy you can't stay awake", "doc"],
  ["ms", "New or worse MS symptoms (vision, weakness, numbness, balance) lasting more than a day", "neuro"],
  ["weeks", "Tired for weeks along with weight loss you can't explain, night sweats, or being very thirsty", "week"],
];
const FLAGS = () => d.m === "tired" ? TIRED_FLAGS : SICK_FLAGS;
const LV = {
  "911": ["Call 911 now", "Don't drive yourself. Unlock the door if you can, and sit or lie down. If you're alone, call first, then text someone."],
  er: ["Go to the ER now", "Have someone drive you, or call 911 if you can't get there safely. Bring your med list. Tell them about your MS and your MS medicine."],
  doc: ["Call your doctor today", "Call your doctor's office now and tell them exactly what you tapped. Closed, or can't reach them? Use the after-hours line, urgent care, or the ER. If it gets worse fast, call 911."],
  week: ["Book a doctor visit this week", "Not an emergency, but worth a real look. Call your doctor's office and say how long it's been going on. Bring the doctor summary from the Health tab."],
  neuro: ["Call your neurologist today", "New or worse MS symptoms lasting over a day can be a relapse. Being sick or overheated can also make old symptoms flare for a while. Either way, call your neurologist's office today and tell them if you're sick. Sudden vision loss, weakness on one side, or trouble speaking: call 911."],
  "988": ["Call or text 988 now", "988 is the Suicide and Crisis Lifeline. Free, any time, call or text. If you're in danger right now, call 911. You don't have to feel this alone."],
};
const FLAG_G = { chest: "isitheart", stroke: "isitstrokems", allergy: "isitallergy", belly: "isitbelly", ms: "msrelapse", immune: "isitinfect", worse: "isitinfect", neck: "isitinfect", fluids: "homestomach", self: "msmood" };

// ---------- Feeling sick: symptoms [key, label, group] ----------
const SYM = [
  ["nose", "Stuffy or runny nose", "Nose, throat, chest"], ["sneeze", "Sneezing, itchy or watery eyes", "Nose, throat, chest"], ["throat", "Sore throat", "Nose, throat, chest"],
  ["cough", "Cough", "Nose, throat, chest"], ["sinus", "Face or sinus pressure", "Nose, throat, chest"], ["ear", "Ear pain or plugged ears", "Nose, throat, chest"],
  ["fever", "Fever or chills", "Whole body"], ["aches", "Body aches", "Whole body"], ["wiped", "Wiped out", "Whole body"], ["head", "Headache", "Whole body"],
  ["nausea", "Queasy", "Stomach"], ["vomit", "Throwing up", "Stomach"], ["diarr", "Diarrhea", "Stomach"], ["const", "Constipated", "Stomach"], ["reflux", "Heartburn or sour taste", "Stomach"],
  ["cut", "Cut or scrape", "Skin"], ["burn", "Small burn (stove, pan, hot water)", "Skin"], ["bite", "Bug bite or sting", "Skin"], ["itch", "Itchy rash or hives", "Skin"], ["sun", "Sunburn", "Skin"],
  ["dizzy", "Dizzy or lightheaded", "Other"], ["spin", "Room spinning", "Other"], ["nosebl", "Nosebleed", "Other"], ["sleep", "Can't sleep", "Other"], ["pee", "Burning or pain when I pee", "Other"],
];
const SL = Object.fromEntries(SYM.map((s) => [s[0], s[1]]));
const SKIN = ["cut", "burn", "bite", "itch", "sun", "nosebl"];
const GUT = ["nausea", "vomit", "diarr"];
const DUR = [["today", "Started today"], ["2d", "2 to 3 days"], ["4d", "4 to 7 days"], ["1w", "1 to 3 weeks"], ["3w", "More than 3 weeks"]];
const DIR = [["better", "Getting better"], ["same", "About the same"], ["worse", "Getting worse"], ["back", "Got better, then worse"]];
const FEV = [["none", "No fever, or didn't check"], ["lo", "Under 100.4°F"], ["f1", "100.4 to 101.9°F"], ["f2", "102 to 102.9°F"], ["f3", "103°F or higher"]];
const FLU = [["ok", "Keeping fluids down"], ["sips", "Small sips only"], ["no", "Can't keep anything down"]];
const lbl = (L, k) => (L.find((x) => x[0] === k) || [])[1] || "";

// ---------- Feeling sick: nurse plans ----------
// steps [title, detail, action?]  action: ["guide", id] | ["toy", k] | ["fit", cat] | ["pf"] | ["tired"]
// watch: things to keep an eye on. call: when to call. trk: show the sick-day log. inf: infection, so MS notes apply.
const KIND = {
  cold: { n: "Common cold", g: "homecold", trk: 1, inf: 1, what: "A virus in your nose and throat. Annoying, not dangerous for most people. It usually runs about a week, sometimes two. Antibiotics don't help colds.", steps: [
    ["Rest more than you think you need", "Your body fights better lying down. Cancel what you can."],
    ["A drink every hour you're awake", "Water, warm tea, broth. Use the glass counter below."],
    ["Ease the stuffiness", "Steam from a shower or a bowl of hot water, or salt-water nose spray. A humidifier helps dry noses too."],
    ["Warm tea with honey for a cough or throat", "Honey soothes and calms a cough for many adults."],
    ["Cold medicine only if you need it", "Many contain acetaminophen, so don't double up. Some make you drowsy, and that stacks with nerve pain meds. Ask the pharmacist which one fits your med list."]],
    watch: ["Fever over 102°F, or any fever lasting more than 3 days", "Getting better, then suddenly worse", "Ear pain, face pain, or thick mucus with fever after a week", "Trouble breathing or wheezing"],
    call: "Not improving after 3 weeks, sudden worsening, a high fever, or trouble breathing: call your doctor. On an immune-affecting MS drug? Tell your neurologist's office you're sick." },
  flu: { n: "Flu or COVID-like illness", g: "homeflu", trk: 1, inf: 1, what: "Fever, body aches, and being knocked flat point to flu, COVID, or another bug like them. Most people get through it at home. People with health conditions like MS should call early, because antiviral medicine works best when it's started in the first day or two.", steps: [
    ["Call your doctor's office today", "Say you have flu-like symptoms, MS, and what MS medicine you're on. Ask about a test and antiviral medicine. It's a phone call, not a visit, most of the time."],
    ["Stay home and rest", "Away from other people, including in the house if you can. A mask helps if you have to be around others."],
    ["Fluids all day", "Small and often. Use the counter below. Pale pee means you're keeping up."],
    ["Fever medicine for comfort, if it's OK for you", "Acetaminophen or ibuprofen, as the label says. Log the time below so you don't double-dose."],
    ["Cool the room, light layers", "Fever plus MS heat sensitivity can make old symptoms flare. Cool cloths help."]],
    watch: ["Trouble breathing, chest pain, confusion, can't stay awake", "Not peeing, or can't keep fluids down", "Better, then fever or cough comes back worse", "MS symptoms getting worse"],
    call: "Any emergency sign (trouble breathing, chest pain or pressure, confusion, seizures, not peeing, severe weakness): get emergency care. You can go back to normal life when you've been fever-free for 24 hours without fever medicine and are getting better overall." },
  throat: { n: "Sore throat", g: "homethroat", trk: 1, inf: 1, what: "Usually a virus, and usually better within a week. Dry air and Sjögren's-type dryness make it worse.", steps: [
    ["Warm salt-water gargle", "Half a teaspoon of salt in a cup of warm water. Gargle and spit. Repeat a few times a day."],
    ["Cool or soft things", "Ice chips, popsicles, cold water, soup, yogurt. Whatever goes down easiest."],
    ["Lozenges or hard candy", "Keeps your throat moist. Sugar-free if you have dry mouth issues."],
    ["Humidifier or steamy shower", "Moist air is kinder to a raw throat.", ["guide", "meddry"]],
    ["Pain reliever if it's OK for you", "As the label says."]],
    watch: ["Fever with white patches on your tonsils and no cough: ask about a strep test", "Swollen, tender lumps in your neck", "Can't swallow your own spit, drooling, or a muffled voice"],
    call: "Trouble breathing, can't swallow, or drooling: go to the ER. Not better after a week, or fever with white patches: call your doctor." },
  cough: { n: "Cough", g: "homecough", trk: 1, inf: 1, what: "Most coughs come from a cold or flu and clear up in 3 to 4 weeks. Reflux and allergies can cause long coughs too.", steps: [
    ["Rest and fluids", "Fluids thin mucus so it comes up easier."],
    ["Hot water with lemon and honey", "Half a lemon, 1 to 2 teaspoons of honey, a mug of hot water. Sip while warm."],
    ["Prop your head up at night", "An extra pillow or a wedge cuts night coughing, especially if reflux plays a part."],
    ["Ask a pharmacist about cough medicine", "Some cough medicines cause drowsiness that stacks with nerve pain meds."]],
    watch: ["Coughing up blood", "Chest pain or trouble breathing", "Hacking cough you can't stop, or it gets much worse fast", "Still coughing after 3 weeks"],
    call: "Coughing blood, chest pain, or hard to breathe: get seen urgently. A cough lasting more than 3 weeks, or weight loss without trying: see your doctor." },
  sinus: { n: "Sinus congestion", g: "homecold", trk: 1, inf: 1, what: "Swollen sinuses after a cold or allergies. Face pressure, stuffy nose, thick mucus. Most get better on their own in 2 to 3 weeks.", steps: [
    ["Warm cloth over your nose and cheeks", "5 to 10 minutes, a few times a day."],
    ["Salt-water rinse or spray", "Use distilled or boiled-then-cooled water for rinses, never straight tap water."],
    ["Steam and fluids", "Shower steam or a bowl of hot water with a towel over your head."],
    ["Sleep with your head up", "Helps drainage."]],
    watch: ["Swelling or redness around your eye", "Severe headache or stiff neck", "Getting worse after it was getting better"],
    call: "Swelling around the eye, vision changes, or a bad headache with fever: get seen today. Severe, or not improving after a week of self-care: call your doctor." },
  allergy: { n: "Allergies (pollen, dust, or pets?)", g: "homeallergy", what: "Sneezing, itchy watery eyes, and a runny nose with clear mucus and no real fever usually means allergies. Pollen seasons depend on where you live, and dust and pet allergies get worse in winter when windows stay shut. Easy to mistake for a cold.", steps: [
    ["Keep the pollen out", "Windows and doors closed on windy or high-pollen days. Change the AC filter."],
    ["Shower and change after being outside", "Pollen rides in on hair and clothes."],
    ["Salt-water nose rinse or spray", "Washes pollen out. Distilled or boiled-then-cooled water only."],
    ["Ask a pharmacist about allergy medicine", "Non-drowsy antihistamines or a steroid nose spray. Drowsy ones stack with nerve pain meds."],
    ["A mask outdoors on bad days", "Helps more than you'd think."]],
    watch: ["Real fever, body aches, or green mucus with fever (more like a bug)", "Wheezing or chest tightness"],
    call: "Wheezing, chest tightness, or swelling of lips or tongue: get emergency care. Allergies wrecking your sleep or not helped by store medicine: ask your doctor." },
  stomach: { n: "Stomach bug", g: "homestomach", trk: 1, inf: 1, what: "Throwing up and diarrhea, usually from a virus or food poisoning. Throwing up usually stops in 1 to 2 days, diarrhea within 5 to 7. The main job is keeping enough fluid in.", steps: [
    ["Tiny sips, often", "A sip or two every few minutes. Ice chips count. Big gulps come back up."],
    ["Oral rehydration drink if you're losing a lot", "Pharmacy rehydration packets or electrolyte drinks replace salt and sugar too. Skip fruit juice and soda; they can make diarrhea worse."],
    ["Eat when you can, plain and low-FODMAP", "White rice, potatoes, eggs, plain chicken, saltines in small amounts, a firm banana.", ["guide", "fodflare"]],
    ["Bathroom setup", "Wipes, a trash can by the bed, and a towel on the floor. Wash hands every time.", ["guide", "caretoilet"]],
    ["Clean the bathroom with bleach spray when you can", "These bugs spread easily. Keep away from others for 2 days after it stops."]],
    watch: ["Dark pee, peeing much less, dizzy when you stand", "Can't keep sips down for most of a day", "Blood in vomit or poop, green vomit, severe belly pain", "Diarrhea over 7 days, or throwing up over 2 days"],
    call: "Can't keep fluids down, signs of dehydration that don't improve, bloody diarrhea, diarrhea over 7 days or vomiting over 2 days: call your doctor today. Vomiting blood, a stiff neck, sudden severe belly pain, or confusion: call 911." },
  nausea: { n: "Nausea", g: "homestomach", trk: 1, what: "Queasy without much else. It can come from a bug, a new or changed medicine, an empty stomach, anxiety, motion, or migraine.", steps: [
    ["Sit up and get fresh air", "A fan on your face, or step outside if it's cool."],
    ["Small sips of something cold and clear", "Water, ginger tea, flat electrolyte drink."],
    ["A few plain crackers", "An empty stomach makes nausea worse. Low-FODMAP saltines or rice cakes are fine."],
    ["Check your meds", "New medicine or a dose change? Nausea is a common side effect, especially early on.", ["guide", "medglp"]],
    ["Slow breathing", "In for 4, out for 6. It settles the gut for some people.", ["toy", "breathe"]]],
    watch: ["Starts throwing up and can't stop", "Severe headache, belly pain, or chest pain with it"],
    call: "Can't keep fluids down, or nausea with chest pain, a severe headache, or severe belly pain: get seen today. Nausea that lingers after a med change: call your prescriber." },
  const: { n: "Constipation", g: "homeconst", what: "Fewer or harder poops than normal for you. Common with MS, pain meds, nerve pain meds like pregabalin, low fluids, and sitting a lot.", steps: [
    ["A big glass of water now, and keep sipping", "Fiber needs water to work."],
    ["Low-FODMAP fiber", "Oats, 2 green kiwis, chia seeds, or a small handful of berries. Add slowly; too much fiber at once means gas.", ["guide", "fodflare"]],
    ["Move a little", "A slow walk, or seated marching for 5 minutes.", ["fit", "seat"]],
    ["Try after a meal, feet on a stool", "Knees above hips makes it easier. Don't strain, and don't ignore the urge.", ["guide", "caretoilet"]],
    ["Ask a pharmacist about a gentle laxative", "Some fiber products are high-FODMAP, so ask which ones fit IBS."]],
    watch: ["Blood in your poop or black poop", "Belly swollen and hard, throwing up, can't pass gas", "Weight loss without trying", "It lasts more than 3 weeks"],
    call: "Bloated and hard belly with vomiting and no gas: go to the ER. Blood, weight loss, or constipation lasting over 3 weeks: see your doctor. MS bowel trouble has treatments; tell your neurologist." },
  reflux: { n: "Heartburn or reflux", g: "homereflux", what: "Stomach acid coming up into your throat. Burning behind your breastbone, sour taste, sometimes a cough at night. Big meals, lying down after eating, and some foods set it off.", steps: [
    ["Stay upright for 2 to 3 hours after eating", "No lying down right after a meal."],
    ["Smaller meals", "Big ones push acid up."],
    ["Raise the head of your bed", "Blocks under the head legs, or a wedge. Extra pillows alone bend you at the waist and can make it worse."],
    ["Notice your triggers", "Common ones: fatty or fried food, chocolate, mint, coffee, alcohol, tomato. Some of these overlap with IBS triggers."],
    ["An antacid, as the label says", "Ask the pharmacist if you need it more than twice a week."]],
    watch: ["Chest pain that might not be heartburn", "Trouble swallowing or food sticking", "Throwing up blood or black poop", "Needing antacids most days"],
    call: "Not sure if it's heartburn or your heart? Call 911. Heartburn more than twice a week, trouble swallowing, or weight loss: see your doctor.", tel: 1 },
  cut: { n: "Cut or scrape", g: "homeskin", what: "Most small cuts and scrapes heal fine at home in a week or two if they're cleaned well.", steps: [
    ["Press to stop the bleeding", "Clean cloth, firm pressure, 10 minutes without peeking. Raise it above your heart if you can."],
    ["Rinse under running water", "Get the dirt out. Mild soap around the cut, not deep in it."],
    ["Thin layer of petroleum jelly", "Keeps it moist so it heals with less scarring."],
    ["Cover it", "Bandage or dressing. Change it daily or when it gets wet or dirty."],
    ["Tetanus check", "Dirty or deep cut and no tetanus shot in 5 years? Call your doctor's office."]],
    watch: ["Redness spreading out from it, warmth, swelling, pus, or red streaks", "Fever", "Edges gaping open, or you can see fat or deeper"],
    call: "Bleeding that won't stop after 10 minutes of firm pressure: ER or 911. Gaping, deep, from an animal or human bite, or a puncture from something dirty: get seen today. Signs of infection: call your doctor." },
  burn: { n: "Minor burn", g: "homeskin", what: "Red, painful skin from a stove, pan, steam, or hot water. Small first-degree burns heal at home.", steps: [
    ["Cool it under cool running water, about 10 minutes", "Or a cool wet cloth. Not ice, not butter, not toothpaste."],
    ["Take off rings or tight things near it", "Before it swells."],
    ["Petroleum jelly, 2 to 3 times a day", "Skip butter, oils, and creams with numbing ingredients."],
    ["Cover loosely with a non-stick bandage", "If a blister forms, leave it alone. Don't pop it."],
    ["Pain reliever if it's OK for you", "As the label says."]],
    watch: ["Blisters bigger than about 3 inches", "White, leathery, or charred skin, or skin that doesn't hurt (deeper burn)", "Signs of infection: more redness, swelling, pus, fever"],
    call: "Large, deep, or on your face, hands, feet, groin, or a joint: get seen today or go to the ER. Chemical or electrical burns: call 911. MS numbness can hide how bad a burn is, so check the skin, not just the pain." },
  bite: { n: "Bug bite or sting", g: "homebites", what: "Most bites and stings, fire ants included, just itch, burn, and swell for a few days. The thing to watch for is an allergic reaction.", steps: [
    ["Fire ants: brush them off fast", "Rub them off briskly with your hand or a cloth. Water won't wash them off; they hold on with their jaws."],
    ["Cold pack, 10 to 15 minutes", "Wrapped in a cloth. Helps swelling and burning."],
    ["Leave the white bumps alone", "Fire ant pustules heal best unpopped. Keep them clean."],
    ["Anti-itch cream or an antihistamine", "Ask the pharmacist. Drowsy antihistamines stack with nerve pain meds."],
    ["Tick? Pull it straight out with tweezers", "Grab close to the skin. Clean the spot. Note the date."]],
    watch: ["Swelling of the face, lips, or tongue, hives all over, trouble breathing, dizzy, nausea", "A big red area that keeps spreading after 2 days, warmth, pus, fever", "Rash or fever in the weeks after a tick bite"],
    call: "Trouble breathing, swelling of face or throat, chest pain, slurred speech, or faintness after a sting: call 911. Signs of infection, or a rash or fever after a tick bite: call your doctor.", tel: 1 },
  itch: { n: "Itchy rash or hives", g: "homerash", what: "Itchy skin and hives have lots of triggers: dry skin, heat, a new soap, a food, a new medicine, or a virus. Most fade in a few days.", steps: [
    ["Cool, wet cloth on it", "5 to 10 minutes. Or a lukewarm oatmeal bath."],
    ["Fragrance-free moisturizer", "Right after a shower, while skin is damp."],
    ["Don't scratch; press or tap instead", "Keep nails short. Cotton gloves at night help some people."],
    ["Think back: anything new?", "Soap, detergent, food, medicine, plant. Stop the new thing if you can, but don't stop a prescription without calling."],
    ["Ask a pharmacist about anti-itch cream or an antihistamine", "Drowsy antihistamines stack with nerve pain meds."]],
    watch: ["Hives with swelling of lips, tongue, or throat, or trouble breathing", "Rash with fever, or skin blistering or peeling", "A painful, blistery band on one side of your body (could be shingles)", "Rash after starting a new medicine"],
    call: "Swelling of face or throat, or trouble breathing: call 911. Rash with fever, blisters, a painful one-sided band, or after a new medicine: call your doctor today. On an immune-affecting MS drug, mention it.", tel: 1 },
  sun: { n: "Sunburn", g: "homerash", what: "Red, hot, sore skin from too much sun. The worst is usually in the first day. MS heat sensitivity can make you feel extra wiped after.", steps: [
    ["Get out of the sun and cool off", "Cool shower or bath, then pat dry and leave a little water on your skin."],
    ["Aloe or soy moisturizer", "While skin is still damp. Skip creams with numbing ingredients."],
    ["Drink extra water", "Sunburn pulls fluid to your skin."],
    ["Pain reliever if it's OK for you", "Ibuprofen helps swelling."],
    ["Leave blisters alone", "They protect the skin underneath. Cover them loosely."]],
    watch: ["Fever, chills, nausea, or feeling faint", "Large areas of blisters", "Pus or swelling (infection)"],
    call: "Blisters over a big area, fever, chills, or feeling sick: get seen. Confusion or no sweating in the heat: call 911 (heat stroke).", tel: 1 },
  dizzy: { n: "Dizzy or lightheaded", g: "homedizzy", what: "Common and usually not serious. Fluids, standing up too fast, heat, low blood sugar, and medicines are common causes. Nerve pain meds like pregabalin list dizziness as a side effect. With MS, spinning (vertigo) can sometimes be a relapse.", steps: [
    ["Sit or lie down until it passes", "Then get up slowly: sit for a minute, then stand with your cane."],
    ["Drink water", "Dehydration is the most common easy fix."],
    ["Eat a small snack", "Especially if you haven't eaten in a while."],
    ["Cool off if you're warm", "Heat lowers blood pressure and makes MS symptoms louder."],
    ["Check your meds", "New med, new dose, or took it late? Dizziness is a common side effect.", ["guide", "medpreg"]]],
    watch: ["One-sided weakness, face drooping, trouble speaking, or double vision", "Fainting", "Hearing loss or ringing in one ear", "Spinning that lasts more than a day"],
    call: "Dizziness with face drooping, weakness on one side, slurred speech, or a sudden severe headache: call 911. Fainting, or spinning lasting more than a day: call your doctor or neurologist today.", tel: 1 },
  nosebl: { n: "Nosebleed", g: "homenose", what: "Usually from dry or irritated blood vessels near the front of the nose. Dry air and Sjögren's dryness make them more likely.", steps: [
    ["Sit up and lean forward", "Not back. Leaning back makes you swallow blood."],
    ["Pinch the soft part of your nose for 10 to 15 minutes", "Just above the nostrils. Breathe through your mouth. Don't peek."],
    ["Ice pack on the bridge of your nose", "Optional. Might help a little."],
    ["For the next day, go easy", "No nose blowing, picking, hot drinks, heavy lifting, or lying flat."],
    ["Prevent the next one", "Salt-water gel or spray, and a humidifier at night.", ["guide", "meddry"]]],
    watch: ["Bleeding longer than 10 to 15 minutes", "Swallowing a lot of blood, feeling weak or dizzy", "Nosebleeds happening often"],
    call: "Bleeding over 15 minutes of pressure, after a head injury, or with weakness or trouble breathing: go to the ER. Frequent nosebleeds, or on a blood thinner: see your doctor." },
  sleep: { n: "Can't sleep", g: "sleep", what: "Pain, worry, heat, bathroom trips, and a busy brain all keep you up. One bad night is miserable but not dangerous.", steps: [
    ["Get out of the clock-watching loop", "Turn the clock away."],
    ["Cool, dark, quiet", "Fan, eye mask, earplugs or a steady sound."],
    ["Slow breathing or a calm toy", "Something boring and gentle.", ["toy", "breathe"]],
    ["Can't sleep after a while? Get up", "Do something dull in dim light, then try again."],
    ["Read the sleep guide tomorrow", "Not tonight.", ["guide", "mssleep"]]],
    watch: ["Loud snoring, gasping, or stopping breathing at night", "Bad sleep most nights for weeks"],
    call: "Poor sleep most nights for weeks, or loud snoring and gasping: tell your doctor. Bladder or pain waking you up has treatments; tell your neurologist." },
  uti: { n: "Possible bladder infection (UTI)", g: "homesickms", trk: 1, inf: 1, what: "Burning when you pee, needing to go often, or cloudy or smelly pee can be a urinary tract infection. These need a doctor and usually antibiotics. With MS, bladder infections are more common and can make old symptoms flare.", steps: [
    ["Call your doctor's office today", "Tell them your symptoms and that you have MS. They may want a urine test."],
    ["Drink water steadily", "Helps flush things through."],
    ["Don't hold it", "Go when you need to."],
    ["Read about MS bladder care", "Bladder problems are common with MS and treatable.", ["guide", "msbladder"]]],
    watch: ["Fever, chills, or pain in your back or side (kidney)", "Throwing up", "Confusion"],
    call: "Fever, back or side pain, vomiting, or confusion: get seen today or go to the ER. Otherwise call your doctor today; don't wait it out." },
  headache: { n: "Headache", g: "isithead", what: "A headache on its own is a pain question. The Pain finder is better at sorting headaches.", steps: [
    ["Run the Pain finder", "It sorts tension, pounding, and jaw headaches and gives steps.", ["pf"]],
    ["Water and a small snack", "Hunger and thirst headaches are common."],
    ["Dark, cool, quiet room", "10 to 20 minutes lying down."]],
    watch: ["Sudden worst headache of your life", "Headache with fever and stiff neck", "After a head bump"],
    call: "Sudden severe headache, headache with fever and stiff neck, or after hitting your head: call 911 or go to the ER.", tel: 1 },
  general: { n: "Not sure yet", g: "homekit", trk: 1, what: "That's OK. Sometimes you just feel off. This basic sick-day kit helps most things and won't make anything worse.", steps: [
    ["Take your temperature", "Log it below. A fever changes the plan."],
    ["Drink a glass of water", "Then keep sipping. Use the counter."],
    ["Eat a little something plain", "Even a few crackers."],
    ["Lie down somewhere cool", "Rest is treatment."],
    ["Check again in a few hours", "I'll ask how you're doing on the Today screen."]],
    watch: ["Anything from the safety list showing up", "A fever appearing", "Getting worse instead of better"],
    call: "Getting worse, or something feels wrong even if you can't name it: call your doctor or the nurse line. Trust that feeling." },
};

// ---------- Wiped out: what it feels like, what set it off ----------
const TFEEL = [
  ["heavy", "Heavy body", "Like walking through mud, or wearing a lead coat."],
  ["fog", "Foggy brain", "Words and thoughts are slow. Hard to follow things."],
  ["sleepy", "Sleepy", "Eyes want to close. Could nod off sitting up."],
  ["weak", "Muscles give out after using them", "Legs or hands work at first, then quit."],
  ["wired", "Wired but tired", "Exhausted and can't settle."],
  ["flat", "Flat, no interest in anything", "Even fun things feel like too much."],
  ["sickish", "Run down, achy, like I'm getting sick", "Scratchy throat, chills, or just off."],
  ["stand", "Woozy when I stand up", "Lightheaded, or worse upright and better lying down."],
  ["dunno", "Just tired. Can't describe it", "That's fine. The next question helps more."],
];
const TCLUE = [
  ["hot", "Got hot, or it's a hot day"], ["sleep", "Slept badly or not enough"], ["did", "Did a lot yesterday or the last couple of days"],
  ["meds", "New med, dose change, or meds at a different time"], ["fuel", "Haven't eaten or had much water"], ["people", "Lots of people, noise, or masking"],
  ["sick", "Fighting a bug, or just got over one"], ["pm", "Gets worse as the day goes on"], ["pain", "Pain kept me up or wore me down"],
  ["weeks", "Been like this for 2 weeks or more"], ["mood", "Down or hopeless most days lately"],
];
const TFL = Object.fromEntries(TFEEL.map((f) => [f[0], f[1]]));
const TCL = Object.fromEntries(TCLUE.map((c) => [c[0], c[1]]));
const BAT = [[0, "Empty", "Can barely move"], [1, "Low", "Basics only"], [2, "Half", "A couple of small things"], [3, "OK", "Most of a normal day"], [4, "Good", "Feeling decent"]];
const BUDGET = [
  "Floor day. Water, food you don't have to cook, meds, bathroom, rest. That's the whole job today, and it counts.",
  "One thing that matters, then rest. Pick it now so you don't spend the energy deciding later.",
  "Two small things with rest between them. Stop before you feel done, not after.",
  "A mostly normal day. Plan rests before you need them, and stop at about 70 percent.",
  "Use it, don't spend it all. Good days are when crashes get set up. Save some for tomorrow.",
];

const TKIND = {
  msfat: { n: "MS fatigue", g: "msfatigue", what: "MS fatigue (lassitude) is its own thing. It often shows up daily, gets worse as the day goes on, comes on suddenly, and gets worse in heat. It isn't about willpower or how much you slept.", steps: [
    ["Rest before you're empty", "Short planned rests, 10 to 20 minutes, beat one big crash. Lie down if you can.", ["guide", "carepace"]],
    ["Cool down", "Cold drink, fan, cool cloth. Even small temperature drops help MS fatigue.", ["guide", "msheat"]],
    ["Do the most important thing first", "Morning energy is usually your best. Spend it on what matters."],
    ["Sit to do things", "Shower chair, sit to cook, sit to dress. Standing costs a lot."],
    ["Tell your neurologist if it's new or worse", "There are rehab programs and medicines that can help."]],
    call: "Suddenly much worse, or with new MS symptoms lasting over a day: call your neurologist. Worse for weeks: bring it up at your next visit; check for sleep, mood, meds, and thyroid or blood count causes too." },
  heat: { n: "Heat fatigue", g: "msheat", what: "Heat drains people with MS fast. Even a small rise in body temperature can slow nerves down. It usually lifts once you cool off.", steps: [
    ["Cool down now", "AC, fan, cold drink, cool cloth on your neck and wrists.", ["guide", "msheat"]],
    ["Lie down somewhere cool for 20 minutes", "Let your temperature come down."],
    ["Water", "Sweating plus heat drains you."],
    ["Plan around the heat", "Errands early or late. Cooling vest or neck wrap for the outside stuff."]],
    call: "Confused, not sweating, very hot skin, or fainting in the heat: call 911 (heat stroke). Not lifting after you're cool, or new symptoms: call your neurologist." },
  sleepd: { n: "Sleep debt", g: "sleep", what: "Short or broken sleep piles up. Pain, bathroom trips, heat, and a busy brain all chip away at it.", steps: [
    ["A short nap, 20 to 30 minutes, before 3 PM", "Set an alarm. Long late naps wreck tonight."],
    ["Lighter day", "Cut what you can."],
    ["Earlier, cooler bedtime tonight", "Fan, dark room, screens off a bit earlier.", ["guide", "mssleep"]],
    ["Notice what broke your sleep", "Pain, bladder, heat, worry? Each has its own fix."]],
    call: "Loud snoring, gasping, or waking up choking: tell your doctor (sleep apnea is common and treatable). Bad sleep most nights for weeks: tell your doctor or neurologist." },
  crash: { n: "Crash after doing too much", g: "coachcrash", what: "You spent more than you had in the last day or two, and the bill came due. Common with MS and chronic pain. Pushing through usually makes it longer.", steps: [
    ["Make today a floor day", "Basics only. Cancel or move what you can.", ["guide", "coachcrash"]],
    ["Rest lying down, more than once", "Real rest: no scrolling, no planning."],
    ["Eat and drink without cooking", "Whatever's easy."],
    ["Next time, stop at 70 percent", "The crash usually comes a day after the overdoing.", ["guide", "carepace"]]],
    call: "Crashes getting longer or more frequent, or not recovering after several days: talk to your doctor or neurologist." },
  meds: { n: "Medicine side effect", g: "medpreg", what: "Drowsiness and fatigue are common side effects of many meds, including nerve pain meds like pregabalin, muscle relaxers, some allergy medicines, and pain medicine. New doses and timing changes hit hardest.", steps: [
    ["Check what changed", "New med, new dose, different time, or doubled up by mistake?", ["guide", "medpreg"]],
    ["Don't stop a medicine on your own", "Some, including pregabalin, shouldn't be stopped suddenly. Call your prescriber or pharmacist."],
    ["Ask about timing", "Sometimes moving a dose to bedtime fixes daytime drowsiness."],
    ["No driving while drowsy", "Get a ride if you need one."]],
    call: "So drowsy you can't stay awake, confused, or breathing slowly: call 911. New fatigue after a med change: call your prescriber or pharmacist." },
  fuel: { n: "Running on empty", g: "careeat", what: "Not enough food or water drains energy fast and quietly. Easy to miss when you're foggy.", steps: [
    ["Drink a full glass of water", "Then keep a bottle in reach.", ["guide", "carewater"]],
    ["Eat something with protein", "Eggs, peanut butter, cheese, a protein shake. Even a few bites.", ["guide", "careeat"]],
    ["Rest 15 minutes", "Let it land."],
    ["Set up easy food for next time", "Snacks you don't have to cook, within arm's reach."]],
    call: "Still wiped after eating and drinking well for a couple of days: talk to your doctor." },
  over: { n: "Sensory or social overload", g: "ndburn", what: "Noise, people, bright lights, and masking drain an autistic and ADHD brain fast. It can look like tiredness, fog, or irritability.", steps: [
    ["Quiet, dim, alone time", "Headphones, low light, door closed.", ["guide", "ndrecover"]],
    ["Something repetitive and gentle", "A calm toy, a familiar show, or a weighted blanket.", ["toy", "garden"]],
    ["Cancel social stuff today", "It's allowed. Say you're not up for it."],
    ["Watch for burnout", "Weeks of this is burnout, not a bad day.", ["guide", "ndburn"]]],
    call: "Weeks of overload with shutdowns, losing skills, or hopeless feelings: talk to someone, your doctor or a therapist. Thoughts of not wanting to be here: call or text 988." },
  sick: { n: "Getting sick", g: "homesickms", what: "Fighting a bug drains you, sometimes before other symptoms show up, and for a while after.", steps: [
    ["Run the Feeling sick finder", "It checks for fever and gives a sick-day plan.", ["sick"]],
    ["Rest and fluids", "Treat it like a sick day even if you're not sure yet."],
    ["Take your temperature", "A fever changes the plan."],
    ["Be patient after", "Fatigue can hang on for days after a bug. Pace your way back."]],
    call: "Fever on an immune-affecting MS drug, or MS symptoms flaring: call your neurologist's office." },
  mood: { n: "Low mood", g: "msmood", what: "Depression shows up as tiredness more often than people think, and it's common with MS and chronic pain. Being down and tired most days for 2 weeks or more is worth telling a doctor. It's treatable.", steps: [
    ["Tell someone today", "A friend, family, or your doctor. Just: I've been really down."],
    ["One small good thing", "Sunlight, a shower, a short walk, a favorite song."],
    ["Book a doctor visit", "Low mood plus fatigue for 2 weeks or more needs a real check.", ["guide", "msmood"]],
    ["Thoughts of not wanting to be here: 988", "Call or text, any time."]],
    call: "Thoughts of hurting yourself or not wanting to be here: call or text 988 now, or 911 if you're in danger. Down most days for 2 weeks or more: see your doctor this week." },
  stand: { n: "Lightheaded when standing", g: "homedizzy", what: "Feeling worse upright and better lying down can come from low fluids, heat, some medicines, or blood pressure dropping when you stand.", steps: [
    ["Sit or lie down now", "Legs up if you can."],
    ["Water, a big glass", "Then keep sipping."],
    ["Stand up in stages", "Sit on the edge for a minute first. Use your cane."],
    ["Cool off", "Heat makes it worse."]],
    call: "Fainting, chest pain, or a racing heartbeat: get seen today, 911 if severe. Happening often: tell your doctor; your blood pressure meds or fluids may need a look." },
  pain: { n: "Pain wearing you down", g: "mspain", what: "Chronic pain takes a lot of energy, even when you're not thinking about it. Treating the pain often helps the tiredness.", steps: [
    ["Run the Pain finder", "Figure out what kind of pain and what to try.", ["pf"]],
    ["Rest in a supported position", "Pillows under knees or between them."],
    ["Basics first: water, food, meds if due", "Pain gets louder when you're empty."]],
    call: "Pain keeping you up most nights, or pain plus fatigue getting worse: tell your doctor. Pain management can be adjusted." },
  general: { n: "Just plain tired", g: "fatigue", what: "Sometimes it's a mix of things, or nothing obvious. This kit helps most tiredness.", steps: [
    ["Water and a small snack", ""],
    ["Cool down if you're warm", ""],
    ["Rest lying down for 15 to 20 minutes", "No phone."],
    ["Do one small thing, then decide", "Energy sometimes shows up after you start, sometimes it doesn't. Both are fine."]],
    call: "Tired most days for weeks without a clear reason: see your doctor. Fatigue has a lot of fixable causes." },
};
const K_OF = () => d.m === "tired" ? TKIND : KIND;

// ---------- Guessing ----------
const cedar = () => { const m = new Date().getMonth(); return m === 11 || m <= 1; };
function guessSick(x) {
  const s = new Set(x.sym), sc = {}, why = {}, M = x.more || {};
  const add = (k, n, r) => { sc[k] = (sc[k] || 0) + n; (why[k] ||= []).push(r); };
  const has = (k) => s.has(k);
  const fev = has("fever") || ["f1", "f2", "f3"].includes(M.fev);
  if (has("nose")) { add("cold", 3, "Stuffy or runny nose is the classic cold start."); add("allergy", 1, "Runny nose can also be allergies."); }
  if (has("sneeze")) { add("allergy", 4, "Sneezing and itchy, watery eyes point to allergies."); add("cold", 1, "Colds make you sneeze too."); }
  if ((has("nose") || has("sneeze")) && !fev && ["1w", "3w"].includes(M.dur)) add("allergy", 2, "It's lasted a while with no fever. Colds usually ease in a week or so.");
  if ((has("nose") || has("sneeze")) && cedar() && !fev) add("allergy", 1, "Winter brings indoor allergies, and winter tree pollen in some areas.");
  if (has("throat")) { add("throat", 3, "You have a sore throat."); add("cold", 1, "Sore throats often start a cold."); }
  if (has("cough")) { add("cough", 3, "You have a cough."); add("cold", 1, "Colds often bring a cough."); }
  if (has("cough") && ["1w", "3w"].includes(M.dur)) add("cough", 2, "The cough has lasted a while, so the cough itself is the main thing.");
  if (has("sinus")) add("sinus", 4, "Face or sinus pressure.");
  if (has("ear")) { add("sinus", 2, "Plugged ears often go with sinus congestion."); add("cold", 1, "Colds can plug your ears."); }
  if (fev) add("flu", 3, "Fever or chills. Colds rarely cause a real fever.");
  if (fev && has("aches")) add("flu", 2, "Fever plus body aches is classic flu.");
  if (has("aches")) add("flu", 2, "Body aches.");
  if (has("wiped") && fev) add("flu", 1, "Knocked flat with a fever.");
  if (["f2", "f3"].includes(M.fev)) add("flu", 2, "Your fever is 102°F or higher.");
  if (has("head") && fev) add("flu", 1, "Headache with fever.");
  if (has("head") && !fev && s.size <= 2) add("headache", 4, "Mostly a headache.");
  if (has("vomit")) add("stomach", 4, "Throwing up.");
  if (has("diarr")) add("stomach", 4, "Diarrhea.");
  if (fev && (has("vomit") || has("diarr"))) add("stomach", 1, "Fever with stomach trouble fits a stomach bug.");
  if (has("nausea")) { add("nausea", 3, "Queasy."); if (has("vomit") || has("diarr")) add("stomach", 1, "Nausea goes with a stomach bug."); }
  if (has("const")) add("const", 5, "Constipated.");
  if (has("reflux")) add("reflux", 5, "Heartburn or a sour taste.");
  if (has("reflux") && has("cough")) add("reflux", 1, "Reflux can cause a cough, especially at night.");
  if (has("cut")) add("cut", 6, "Cut or scrape.");
  if (has("burn")) add("burn", 6, "Small burn.");
  if (has("bite")) add("bite", 6, "Bug bite or sting.");
  if (has("itch")) add("itch", 5, "Itchy rash or hives.");
  if (has("sun")) add("sun", 6, "Sunburn.");
  if (has("dizzy")) add("dizzy", 4, "Dizzy or lightheaded.");
  if (has("spin")) add("dizzy", 5, "The room spinning.");
  if (has("nosebl")) add("nosebl", 6, "Nosebleed.");
  if (has("sleep")) add("sleep", 3, "Can't sleep.");
  if (has("pee")) add("uti", 7, "Burning or pain when you pee is the classic bladder infection sign.");
  if (has("wiped") && s.size === 1) add("general", 1, "Just wiped out. The Wiped out finder may fit better.");
  const R = Object.entries(sc).filter(([k]) => k !== "general").sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ k, s: n, why: why[k] }));
  if (!R.length || R[0].s < 2) R.unshift({ k: "general", s: 0, why: ["Not enough clues to say for sure."] });
  return R;
}
function guessTired(x) {
  const f = new Set(x.feel), c = new Set(x.clue), sc = {}, why = {};
  const add = (k, n, r) => { sc[k] = (sc[k] || 0) + n; (why[k] ||= []).push(r); };
  if (c.has("hot")) add("heat", 5, "You got hot. Heat drains people with MS fast.");
  if (c.has("pm")) add("msfat", 3, "Worse as the day goes on is typical MS fatigue.");
  if (f.has("heavy")) add("msfat", 2, "A heavy, lead-coat feeling is how many people describe MS fatigue.");
  if (f.has("weak")) add("msfat", 3, "Muscles giving out with use is a common MS fatigue pattern.");
  if (f.has("fog")) { add("msfat", 1, "Brain fog often comes with MS fatigue."); add("over", 1, "Fog can also be overload."); }
  if (f.has("sleepy")) { add("sleepd", 2, "Sleepy, eyes closing."); add("meds", 1, "Drowsiness is also a common med side effect."); }
  if (c.has("sleep")) add("sleepd", 4, "You slept badly or not enough.");
  if (c.has("did")) add("crash", 5, "You did a lot in the last day or two. Crashes often land a day later.");
  if (c.has("meds")) add("meds", 5, "A med changed. Fatigue and drowsiness are common side effects.");
  if (c.has("fuel")) add("fuel", 5, "You haven't eaten or had much water.");
  if (c.has("people")) add("over", 4, "Lots of people, noise, or masking.");
  if (f.has("wired")) { add("over", 2, "Wired but tired often means an overloaded nervous system."); add("sleepd", 1, "It can also come from short sleep."); }
  if (c.has("sick") || f.has("sickish")) add("sick", 4, c.has("sick") ? "You're fighting a bug, or just were." : "Achy and run down, like you're getting sick.");
  if (c.has("mood")) add("mood", 5, "Down or hopeless most days lately.");
  if (f.has("flat")) add("mood", 3, "Flat, with no interest in things.");
  if (c.has("weeks") && (f.has("flat") || c.has("mood"))) add("mood", 2, "It's been 2 weeks or more.");
  if (c.has("weeks")) add("msfat", 1, "Long-lasting fatigue is common with MS, but worth a doctor visit too.");
  if (f.has("stand")) add("stand", 5, "Worse when you stand up.");
  if (c.has("pain")) add("pain", 4, "Pain is wearing you down.");
  const R = Object.entries(sc).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ k, s: n, why: why[k] }));
  if (!R.length || R[0].s < 2) R.unshift({ k: "general", s: 0, why: ["Not enough clues to say for sure."] });
  return R;
}
const guess = (x) => x.m === "tired" ? guessTired(x) : guessSick(x);

// Extra warnings from the details step (sick mode)
function escalate(x) {
  const M = x.more || {}, s = new Set(x.sym), out = [];
  const long = (a) => a.includes(M.dur);
  if (M.fev === "f3") out.push("A fever of 103°F or higher: call your doctor today.");
  if (["f1", "f2", "f3"].includes(M.fev) && long(["4d", "1w", "3w"])) out.push("A fever lasting more than 3 days: call your doctor.");
  if (M.dir === "back") out.push("Better, then worse again can mean a second infection on top of the first. Call your doctor today.");
  if (M.flu === "no") out.push("Can't keep fluids down: call your doctor today. If you're also dizzy, confused, or not peeing, get seen now.");
  if (s.has("cough") && M.dur === "3w") out.push("A cough lasting more than 3 weeks should be checked by your doctor.");
  if (s.has("throat") && long(["1w", "3w"]) && M.dir !== "better") out.push("A sore throat that isn't better after a week: call your doctor.");
  if (s.has("diarr") && long(["1w", "3w"])) out.push("Diarrhea for more than 7 days: call your doctor.");
  if (s.has("vomit") && long(["4d", "1w", "3w"])) out.push("Throwing up for more than 2 days: call your doctor today.");
  if ((s.has("nose") || s.has("sneeze")) && M.dur === "3w" && M.dir !== "better") out.push("Cold symptoms not improving after 3 weeks: see your doctor.");
  if (M.dir === "worse" && long(["4d", "1w", "3w"])) out.push("Getting worse after several days: call your doctor.");
  if (s.has("const") && M.dur === "3w") out.push("Constipation lasting more than 3 weeks: see your doctor.");
  return out;
}

// ---------- Draft and steps ----------
const STEPS_S = ["safe", "what", "more", "plan"], STEPS_T = ["safe", "feel", "clue", "bat", "plan"];
const STEPS = () => !d || !d.m ? ["pick"] : d.m === "tired" ? STEPS_T : STEPS_S;
let d = null;
function start(m = "", o = {}) { d = { m: m || "", step: m ? "safe" : "pick", sym: [], feel: [], clue: [], more: {}, b: undefined, flag: null, alt: null, tried: [], saved: false, doc: false, note: "", ...o }; }
function back() {
  if (!d) return false;
  if (d.flag) { d.flag = null; H.render(); return true; }
  const L = STEPS(), i = L.indexOf(d.step);
  if (d.saved) return false;
  if (i <= 0) { if (d.m && d.pickFirst) { d.m = ""; d.step = "pick"; H.render(); return true; } return false; }
  d.step = L[i - 1]; H.render(); return true;
}
const NAME = () => d.m === "tired" ? "Wiped out" : "Feeling sick";
const nav = (label = "Next") => `<div class="pf-nav"><button class="btn ghost" data-sf="back">Back</button><button class="btn primary lg" data-sf="next">${label}</button></div>`;
const head = (h, sub) => { const L = STEPS(), i = L.indexOf(d.step); return `<section class="list-h pf-h"><div><p class="eyebrow">${NAME()} · ${i + 1} of ${L.length}</p><h1>${h}</h1>${sub ? `<p class="muted">${sub}</p>` : ""}</div></section>`; };
const chk = (attr, k, label, on, sub) => `<button type="button" class="pf-opt${on ? " on" : ""}" role="checkbox" aria-checked="${on}" data-${attr}="${k}"><span class="pf-box" aria-hidden="true"></span><span><b>${esc(label)}</b>${sub ? `<span class="muted sm">${esc(sub)}</span>` : ""}</span></button>`;
const rad = (attr, k, label, on) => `<button type="button" class="chip" role="radio" aria-checked="${on}" data-${attr}="${k}">${esc(label)}</button>`;

function vPick() {
  return `<section class="list-h pf-h"><div><p class="eyebrow">Home nurse</p><h1>How are you feeling?</h1><p class="muted">Pick the closest one. Each starts with a quick safety check, then gives you a step-by-step plan.</p></div></section>
    <section class="pf-wrap"><div class="pf-opts sf-pick">
      <button type="button" class="pf-opt" data-sfm="sick"><span><b>Feeling sick</b><span class="muted sm">Cold, flu, fever, stomach, skin, dizzy, allergies, and more</span></span></button>
      <button type="button" class="pf-opt" data-sfm="tired"><span><b>Wiped out</b><span class="muted sm">Tired, foggy, drained, or crashed. Figures out which kind and what to do</span></span></button>
      <button type="button" class="pf-opt" data-go-pf><span><b>Something hurts</b><span class="muted sm">The Pain finder</span></span></button>
    </div></section>
    <p class="muted fine">Not medical advice. If something feels seriously wrong, trust that and call.</p>`;
}
function vSafe() {
  const t = d.m === "tired" ? ["Wiped out", "First, a quick safety check. Then we figure out what kind of tired this is and what to do about it."] : ["Feeling sick", "First, a quick safety check. Then tell me what's going on and I'll give you a nurse-style plan."];
  return `${head(t[0], t[1])}
    <section class="pf-wrap"><h2>Any of these right now?</h2><p class="muted sm">Tap one if it fits. If none do, tap "None of these."</p>
    <div class="pf-opts">${FLAGS().map(([k, x]) => `<button type="button" class="pf-opt flag" data-sff="${k}"><span><b>${esc(x)}</b></span></button>`).join("")}</div></section>
    <div class="pf-nav"><button class="btn ghost" data-sf="back">Back</button><button class="btn primary lg" data-sf="next">None of these</button></div>
    <p class="muted fine">Not medical advice. If something feels seriously wrong, trust that and call.</p>`;
}
function vFlag() {
  const f = FLAGS().find((x) => x[0] === d.flag), lv = f[2], t = LV[lv], g = FLAG_G[d.flag];
  const tel = lv === "988" ? `<a class="btn sos" href="tel:988">Call 988</a><a class="btn ghost" href="sms:988">Text 988</a>` : lv === "911" || lv === "er" ? `<a class="btn sos" href="tel:911">Call 911</a>` : lv === "doc" ? `<a class="btn ghost" href="tel:911">Call 911 if it gets worse fast</a>` : "";
  return `<section class="list-h"><div><p class="eyebrow">Safety check</p><h1>${t[0]}</h1></div></section>
    <section class="pf-wrap pf-flag${lv === "neuro" || lv === "week" ? " ms" : ""}"><p><b>You tapped:</b> ${esc(f[1])}.</p><p>${esc(t[1])}</p>
    <div class="cta-row">${tel}${g ? `<button class="btn ghost" data-sfg="${g}">Read the guide</button>` : ""}</div></section>
    <div class="pf-nav"><button class="btn ghost" data-sf="unflag">I tapped that by mistake</button></div>`;
}
function vWhat() {
  const groups = [...new Set(SYM.map((s) => s[2]))];
  return `${head("What's going on?", "Tap everything that fits. Skip what you're not sure about.")}
    ${groups.map((g) => `<section class="pf-wrap"><h2>${esc(g)}</h2><div class="pf-opts two">${SYM.filter((s) => s[2] === g).map(([k, l]) => chk("sfs", k, l, d.sym.includes(k))).join("")}</div></section>`).join("")}
    <p class="muted sm">Mostly pain? <button class="linkbtn" data-go-pf>Use the Pain finder</button>. Mostly tired? <button class="linkbtn" data-sfm="tired">Try Wiped out</button>.</p>
    ${nav(d.sym.length ? "Next" : "Skip")}`;
}
function vMore() {
  const s = new Set(d.sym), M = d.more, skinOnly = d.sym.length && d.sym.every((k) => SKIN.includes(k));
  const showFev = !skinOnly, showFlu = GUT.some((k) => s.has(k)) || s.has("fever") || ["f1", "f2", "f3"].includes(M.fev);
  const row = (h, attr, L, cur, sub) => `<section class="pf-wrap"><h2>${h}</h2>${sub ? `<p class="muted sm">${sub}</p>` : ""}<div class="chips sf-chips" role="radiogroup" aria-label="${esc(h)}">${L.map(([k, l]) => rad(attr, k, l, cur === k)).join("")}</div></section>`;
  return `${head("A few details", "All optional. They help me spot when it's time to call.")}
    ${row("How long has it been going on?", "sfdur", DUR, M.dur)}
    ${row("Which way is it going?", "sfdir", DIR, M.dir)}
    ${showFev ? row("Temperature?", "sffev", FEV, M.fev, "100.4°F or higher counts as a fever. No thermometer? Hot and shivery counts as \"fever or chills\" on the last screen.") : ""}
    ${showFlu ? row("Keeping fluids down?", "sfflu", FLU, M.flu) : ""}
    ${nav()}`;
}
function vFeel() {
  return `${head("What's the tired like?", "Tap any that fit. Mixed is normal.")}
    <section class="pf-wrap"><div class="pf-opts">${TFEEL.map(([k, l, s]) => chk("sfe", k, l, d.feel.includes(k), s)).join("")}</div></section>${nav(d.feel.length ? "Next" : "Skip")}`;
}
function vClue() {
  return `${head("What might be behind it?", "Tap anything that's true lately. Skip if none.")}
    <section class="pf-wrap"><div class="pf-opts two">${TCLUE.map(([k, l]) => chk("sfc", k, l, d.clue.includes(k))).join("")}</div></section>${nav(d.clue.length ? "Next" : "Skip")}`;
}
function vBat() {
  return `${head("How much is in the tank?", "Your energy right now. This sets today's budget. Optional.")}
    <section class="pf-wrap"><div class="pf-opts sf-bat">${BAT.map(([v, l, s]) => `<button type="button" class="pf-opt${d.b === v ? " on" : ""}" role="radio" aria-checked="${d.b === v}" data-sfb="${v}"><span class="sf-cells" aria-hidden="true">${[0, 1, 2, 3].map((i) => `<i class="${i < v ? "f" : ""}"></i>`).join("")}</span><span><b>${l}</b><span class="muted sm">${s}</span></span></button>`).join("")}</div></section>${nav(d.b == null ? "Skip" : "Next")}`;
}
function actBtn(a) {
  if (!a) return "";
  const [t, v] = a;
  if (t === "toy") return `<button class="btn ghost sm" data-sft="${v}">${v === "breathe" ? "Breathe with me" : v === "garden" ? "Rock garden" : "Open a toy"}</button>`;
  if (t === "guide") return `<button class="btn ghost sm" data-sfg="${v}">Open guide</button>`;
  if (t === "fit") return `<button class="btn ghost sm" data-sfx="${v}">Seated moves</button>`;
  if (t === "pf") return `<button class="btn ghost sm" data-go-pf>Pain finder</button>`;
  if (t === "sick") return `<button class="btn ghost sm" data-sfm="sick">Feeling sick finder</button>`;
  return "";
}
const MS_INF = `<section class="pf-wrap sf-ms"><h2>With MS</h2><ul><li>Infections and fever can make old MS symptoms flare for a while (a pseudo-relapse). It usually settles as you get better. New symptoms, or ones lasting past the illness, call your neurologist.</li><li>On an MS drug that affects your immune system, like an infusion? Tell your neurologist's office you're sick, and mention it before your next dose.</li></ul></section>`;

// ---------- Sick-day log ----------
const todayLog = (make) => { const L = dlog(), t = isoOff(0); let e = L.find((x) => x.d === t); if (!e && make) { e = { d: t, gl: 0, pee: 0, t: [], med: [] }; L.push(e); if (L.length > 30) L.splice(0, L.length - 30); } return e; };
const hm = (at) => new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const TEMPS = [["98", "Normal"], ["100", "99 to 100.3"], ["101", "100.4 to 101.9"], ["102", "102 to 102.9"], ["103", "103 or higher"]];
function tracker(compact) {
  const e = todayLog(false) || { gl: 0, pee: 0, t: [], med: [] }, lt = e.t[e.t.length - 1], lm = e.med[e.med.length - 1];
  const tl = (v) => (TEMPS.find((x) => x[0] === v) || [])[1] || v;
  return `<section class="pf-wrap sf-trk"><h2>Sick-day log</h2>${compact ? "" : `<p class="muted sm">Tap as you go. It's dated, so you can tell the doctor exactly what happened.</p>`}
    <div class="sf-trk-row"><button class="btn ghost" data-sfl="gl">+ Glass of fluid</button><span class="sf-n"><b>${e.gl}</b> today</span></div>
    <div class="sf-trk-row"><button class="btn ghost" data-sfl="pee">+ Peed</button><span class="sf-n"><b>${e.pee}</b> today</span></div>
    <div class="sf-trk-row"><button class="btn ghost" data-sfl="med">Took a fever or pain reducer</button><span class="sf-n">${lm ? `Last: <b>${esc(hm(lm))}</b>` : "None logged"}</span></div>
    ${compact ? "" : `<p class="sm"><b>Temperature</b> ${lt ? `<span class="muted">Last: ${esc(tl(lt[1]))}°F at ${esc(hm(lt[0]))}</span>` : ""}</p><div class="chips sf-chips">${TEMPS.map(([v, l]) => `<button class="chip" data-sftemp="${v}">${esc(l)}</button>`).join("")}</div>`}
    ${e.gl < 4 && new Date().getHours() >= 14 ? `<p class="muted sm">Aim for a glass every hour or two while you're sick. Pale yellow pee means you're keeping up.</p>` : ""}
    ${lm ? `<p class="muted sm">Check the label before the next dose. Many cold medicines also contain acetaminophen, so count those too.</p>` : ""}</section>`;
}
function bindTracker(m) {
  $$("[data-sfl]", m).forEach((b) => b.onclick = () => { const e = todayLog(true), k = b.dataset.sfl; if (k === "med") e.med.push(Date.now()); else e[k]++; save(); toast(k === "gl" ? `Glass ${e.gl}. Nice.` : k === "pee" ? "Logged." : `Logged at ${hm(Date.now())}.`, () => { if (k === "med") e.med.pop(); else e[k] = Math.max(0, e[k] - 1); save(); H.render(); }); H.render(); });
  $$("[data-sftemp]", m).forEach((b) => b.onclick = () => { const e = todayLog(true), v = b.dataset.sftemp; e.t.push([Date.now(), v]); save();
    toast(v === "103" ? "Logged. 103°F or higher: call your doctor today." : v === "102" ? "Logged. Fever medicine can help comfort; keep drinking." : "Logged.", () => { e.t.pop(); save(); H.render(); }); H.render(); });
}

function vPlan() {
  const R = guess(d), KK = K_OF(), k = d.alt && KK[d.alt] ? d.alt : R[0].k, K = KK[k], top = R.find((x) => x.k === k) || R[0], others = R.filter((x) => x.k !== k && x.k !== "general" && x.s >= 2).slice(0, 3);
  const tired = d.m === "tired", esc8 = tired ? [] : escalate(d);
  const sum = tired ? [d.feel.filter((x) => x !== "dunno").map((x) => lc(TFL[x])).join(", "), d.b != null ? `Energy: ${BAT[d.b][1].toLowerCase()}` : ""].filter(Boolean).join(" · ")
    : [d.sym.map((x) => lc(SL[x])).join(", "), lbl(DUR, d.more.dur), d.more.fev && d.more.fev !== "none" ? lbl(FEV, d.more.fev) : ""].filter(Boolean).join(" · ");
  const hb = helpedBefore(k);
  const extra = !tired && others.length && d.sym.length > 1 ? `<p class="muted sm">You picked more than one thing. This plan covers ${esc(K.n.toLowerCase())}. The others are under "Also going on" below.</p>` : "";
  return `<section class="list-h pf-h"><div><p class="eyebrow">${NAME()} · your nurse plan</p><h1>${k === "general" ? "Here's what to try" : `Most likely: ${esc(K.n)}`}</h1>${sum ? `<p class="muted sm">${esc(sum)}</p>` : ""}</div></section>
    ${esc8.length ? `<section class="pf-warn"><b>Call your doctor</b><ul>${esc8.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>` : ""}
    ${tired && d.clue.includes("mood") ? `<p class="pf-warn"><b>If you've had thoughts of not wanting to be here,</b> call or text 988 any time. <a href="tel:988">Call 988</a></p>` : ""}
    ${hb ? `<section class="pf-wrap pf-hb"><h2>What helped last time</h2><p>${esc(fmtAgo(hb.e.at))}: ${esc(hb.steps.join("; "))}.</p></section>` : ""}
    <section class="pf-wrap"><p>${esc(K.what)}</p>${extra}${k !== "general" ? `<details class="pf-why"><summary>Why I think so</summary><ul>${top.why.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></details>` : ""}</section>
    ${tired ? `<section class="pf-wrap sf-budget"><h2>Today's energy budget</h2><p>${esc(BUDGET[d.b == null ? 1 : d.b])}</p></section>` : ""}
    <section class="pf-wrap"><h2>Do these, in order</h2><p class="muted sm">One at a time. Tap each one when it's done. Just the first one counts.</p>
      <ol class="pf-steps">${K.steps.map(([t, s, a], i) => `<li class="${d.tried.includes(i) ? "done" : ""}"><button type="button" class="pf-step" role="checkbox" aria-checked="${d.tried.includes(i)}" data-sfd="${i}"><span class="pf-box" aria-hidden="true"></span><span><b>${esc(t)}</b>${s ? `<span class="sm">${esc(s)}</span>` : ""}</span></button>${actBtn(a)}</li>`).join("")}</ol></section>
    ${!tired && K.trk ? tracker() : ""}
    ${!tired && K.inf ? MS_INF : ""}
    ${K.watch ? `<section class="pf-wrap"><h2>Watch for</h2><ul class="sf-watch">${K.watch.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></section>` : ""}
    ${others.length ? `<section class="pf-wrap"><h2>${tired ? "Doesn't sound right?" : "Also going on, or doesn't sound right?"}</h2><p class="muted sm">${tired ? "It could also be:" : "Tap one to see its plan:"}</p><div class="cta-row">${others.map((o) => `<button class="btn ghost sm" data-sfk="${o.k}">${esc(KK[o.k].n)}</button>`).join("")}${d.alt ? `<button class="btn ghost sm" data-sfk="">Back to my first guess</button>` : ""}</div></section>` : d.alt ? `<div class="cta-row"><button class="btn ghost sm" data-sfk="">Back to my first guess</button></div>` : ""}
    ${K.g ? `<div class="cta-row"><button class="btn ghost" data-sfg="${K.g}">Read the full guide</button></div>` : ""}
    ${docBox()}
    <section class="pf-wrap pf-call"><h2>When to call</h2><p>${esc(K.call)}</p><p class="muted sm">${esc(NURSE)}</p>${K.tel ? `<div class="cta-row"><a class="btn sos sm" href="tel:911">Call 911</a></div>` : ""}</section>
    <div class="pf-nav">${d.saved ? `<button class="btn primary lg" data-sf="done">Done</button>` : `<button class="btn ghost" data-sf="back">Back</button><button class="btn primary lg" data-sf="save">Save. Check on me later</button>`}</div>
    <p class="muted fine">Saved on this phone only. Not medical advice.</p>`;
}
function docBox() {
  return `<section class="pf-wrap pf-doc"><h2>For your doctor</h2>
    <button type="button" class="pf-step pf-docchk${d.doc ? " on" : ""}" role="checkbox" aria-checked="${d.doc}" data-sfdoc><span class="pf-box" aria-hidden="true"></span><span><b>Add this to my doctor summary</b><span class="sm">Shows up dated, with what was going on and what you tried. Find it under Health, How you've been.</span></span></button>
    ${d.doc ? `<label class="fld"><span>Anything else for the doctor? <em>(optional)</em></span><textarea id="sf-note" rows="2" maxlength="200" placeholder="Like: fever came back on day 3, or started after the new med">${esc(d.note)}</textarea></label>` : ""}</section>`;
}
function fmtAgo(t) { const h = (Date.now() - t) / 36e5; return h < 1 ? "Earlier today" : h < 24 ? `${Math.round(h)} hours ago` : h < 48 ? "Yesterday" : `${Math.round(h / 24)} days ago`; }
function helpedBefore(k) {
  const L = log().filter((e) => e.res === "better" && e.k === k && (e.tried || []).length), e = L[L.length - 1]; if (!e) return null;
  const KK = e.m === "tired" ? TKIND : KIND; return { e, steps: e.tried.map((i) => KK[e.k]?.steps[i]?.[0]).filter(Boolean) };
}

function view() {
  if (!d) start();
  if (d.flag) return vFlag();
  if (!d.m) return vPick();
  return { safe: vSafe, what: vWhat, more: vMore, feel: vFeel, clue: vClue, bat: vBat, plan: vPlan }[d.step]();
}
function toggle(arr, k) { const i = arr.indexOf(k); if (i >= 0) arr.splice(i, 1); else arr.push(k); }
function bind(m) {
  const re = () => H.render();
  const tog = (attr, arr, excl) => $$(`[data-${attr}]`, m).forEach((b) => b.onclick = () => {
    const k = b.getAttribute("data-" + attr); toggle(arr, k);
    if (excl && k === excl && arr.includes(k)) arr.splice(0, arr.length, k); else if (excl && k !== excl) { const j = arr.indexOf(excl); if (j >= 0) arr.splice(j, 1); }
    $$(`[data-${attr}]`, m).forEach((x) => { const on = arr.includes(x.getAttribute("data-" + attr)); x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
    const n = $('[data-sf="next"]', m); if (n) n.textContent = arr.length ? "Next" : "Skip";
  });
  tog("sfs", d.sym); tog("sfe", d.feel, "dunno"); tog("sfc", d.clue);
  const radio = (attr, key) => $$(`[data-${attr}]`, m).forEach((b) => b.onclick = () => { const v = b.getAttribute("data-" + attr); d.more[key] = d.more[key] === v ? undefined : v;
    if (key === "fev") return re();
    $$(`[data-${attr}]`, m).forEach((x) => x.setAttribute("aria-checked", d.more[key] === x.getAttribute("data-" + attr))); });
  radio("sfdur", "dur"); radio("sfdir", "dir"); radio("sffev", "fev"); radio("sfflu", "flu");
  $$("[data-sfb]", m).forEach((b) => b.onclick = () => { const v = +b.dataset.sfb; d.b = d.b === v ? undefined : v; re(); });
  $$("[data-sfm]", m).forEach((b) => b.onclick = () => { start(b.dataset.sfm, { pickFirst: !d.m || d.pickFirst }); window.scrollTo(0, 0); re(); });
  $$("[data-sff]", m).forEach((b) => b.onclick = () => { d.flag = b.dataset.sff; logFlag(d.flag); re(); });
  $$("[data-sfd]", m).forEach((b) => b.onclick = () => { toggle(d.tried, +b.dataset.sfd); if (d.saved) persist(); const li = b.closest("li"), on = d.tried.includes(+b.dataset.sfd); li.classList.toggle("done", on); b.setAttribute("aria-checked", on); });
  $$("[data-sfk]", m).forEach((b) => b.onclick = () => { d.alt = b.dataset.sfk || null; d.tried = []; re(); window.scrollTo(0, 0); });
  const dc = $("[data-sfdoc]", m); if (dc) dc.onclick = () => { d.doc = !d.doc; if (d.saved) persist(); re(); if (d.doc) $("#sf-note")?.focus(); };
  const nt = $("#sf-note", m); if (nt) nt.oninput = () => { d.note = nt.value.slice(0, 200); if (d.saved) persist(); };
  $$("[data-sft]", m).forEach((b) => b.onclick = () => H.toy(b.dataset.sft));
  $$("[data-sfg]", m).forEach((b) => b.onclick = () => H.guide(b.dataset.sfg));
  $$("[data-sfx]", m).forEach((b) => b.onclick = () => H.fit(b.dataset.sfx));
  bindTracker(m);
  $$("[data-sf]", m).forEach((b) => b.onclick = () => {
    const a = b.dataset.sf, L = STEPS(), i = L.indexOf(d.step);
    if (a === "next") { d.step = L[Math.min(L.length - 1, i + 1)]; window.scrollTo(0, 0); return re(); }
    if (a === "back") return back() || H.back();
    if (a === "unflag") { d.flag = null; return re(); }
    if (a === "save") return saveIt();
    if (a === "done") { d = null; H.back(); }
  });
}
function logFlag(f) { log().push({ d: isoOff(0), at: Date.now(), m: d.m, flag: f }); trim(); save(); }
function trim() { const L = log(); if (L.length > SF_MAX) L.splice(0, L.length - SF_MAX); }
let lastId = null;
function saveIt() {
  const R = guess(d), k = d.alt || R[0].k;
  const e = { id: Date.now().toString(36), d: isoOff(0), at: Date.now(), m: d.m, k, tried: d.tried.slice() };
  if (d.m === "tired") { e.feel = d.feel.slice(); e.clue = d.clue.slice(); if (d.b != null) e.b = d.b; }
  else { e.sym = d.sym.slice(); const M = Object.fromEntries(Object.entries(d.more).filter(([, v]) => v)); if (Object.keys(M).length) e.more = M; }
  if (d.doc) { e.doc = 1; if (d.note.trim()) e.note = d.note.trim().slice(0, 200); }
  log().push(e); trim(); save(); lastId = e.id; d.saved = true; if (e.sym) H.offLog?.(e.sym); // v179: Felt off tracker, if used
  toast(d.doc ? "Saved and added to your doctor summary. I'll check on you later." : "Saved. I'll check on you on the Today screen in a bit."); H.render();
}
function persist() { const e = log().find((x) => x.id === lastId); if (!e) return; e.tried = d.tried.slice(); if (d.doc) { e.doc = 1; const n = d.note.trim().slice(0, 200); if (n) e.note = n; else delete e.note; } else { delete e.doc; delete e.note; } save(); }

// ---------- Today: follow-up (1 to 12 hours after a save) and the sick-day card ----------
const pending = () => { const L = log(); for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e.flag) continue; if (e.res || e.skip) return null; const age = Date.now() - e.at; return age >= 60 * 6e4 && age <= 12 * 36e5 ? e : null; } return null; };
const sickNow = () => { const L = log(); for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e.flag || e.m !== "sick") continue; if (e.res === "better" || !KIND[e.k]?.trk) return null; return Date.now() - e.at <= 48 * 36e5 ? e : null; } return null; };
let fu = null;
function followCard() {
  if (fu && fu.ans) {
    const x = log().find((y) => y.id === fu.id), KK = x?.m === "tired" ? TKIND : KIND, K = KK[x?.k] || KK.general;
    if (fu.ans === "better") return `<section class="share-box pf-fu"><div><h2>Good. Noted what helped</h2><p class="muted sm">${x?.tried?.length ? `Next time, I'll remind you: ${esc(x.tried.map((i) => K.steps[i]?.[0]).filter(Boolean).join("; "))}.` : "Next time, tap the steps you tried so I can remind you what worked."} ${x?.m === "tired" ? "Feeling better is when crashes get set up. Go easy." : "Keep drinking and resting for another day; relapses of a bug are common when people jump back in."}</p></div><button class="btn ghost" data-sfu="ok">Got it</button></section>`;
    if (fu.ans === "same") { const left = K.steps.map((s, i) => [s, i]).filter(([, i]) => !(x?.tried || []).includes(i));
      return `<section class="share-box pf-fu"><div><h2>About the same. Next thing to try</h2>${left.length ? `<p><b>${esc(left[0][0][0])}.</b> ${esc(left[0][0][1] || "")}</p>` : `<p>You've done the whole list. Run the finder again, or call the nurse line if it's dragging on.</p>`}</div><div class="cta-row"><button class="btn primary" data-go-sf="${x?.m || ""}">Run it again</button><button class="btn ghost" data-sfu="ok">OK</button></div></section>`; }
    return `<section class="share-box pf-fu worse"><div><h2>Getting worse</h2><p>${esc(K.call)}</p><p class="muted sm">Worse and can't explain why? Call your doctor's office or the nurse line today. Trouble breathing, chest pain, confusion, or one-sided weakness: call 911.</p></div><div class="cta-row"><a class="btn sos sm" href="tel:911">Call 911</a><button class="btn ghost" data-go-sf="${x?.m || ""}">Run it again</button><button class="btn ghost" data-sfu="ok">OK</button></div></section>`;
  }
  const e = pending();
  if (e) { const KK = e.m === "tired" ? TKIND : KIND, K = KK[e.k] || KK.general;
    return `<section class="share-box pf-fu"><div><p class="eyebrow">Checking on you</p><h2>${e.m === "tired" ? "That tiredness" : esc(K.n)} from ${esc(fmtAgo(e.at).toLowerCase())}</h2><p class="muted sm">How are you doing now?</p></div>
      <div class="cta-row"><button class="btn ghost" data-sfu="better">Better</button><button class="btn ghost" data-sfu="same">Same</button><button class="btn ghost" data-sfu="worse">Worse</button><button class="btn ghost sm" data-sfu="skip">Skip</button></div></section>`; }
  const s = sickNow();
  if (s) { const K = KIND[s.k]; return `<section class="share-box sf-today"><div><p class="eyebrow">Sick day</p><h2>${esc(K.n)}: rest and fluids</h2><p class="muted sm">${esc(K.steps[0][0])}. Log as you go.</p></div>${tracker(true)}<div class="cta-row"><button class="btn ghost sm" data-sfopen="${s.id}">Open my plan</button><button class="btn ghost sm" data-sfu="well">I'm better now</button></div></section>`; }
  return "";
}
function bindFollow(m) {
  $$("[data-sfu]", m).forEach((b) => b.onclick = () => {
    const a = b.dataset.sfu;
    if (a === "ok") { fu = null; return H.render(); }
    if (a === "well") { const s = sickNow(); if (s) { s.res = "better"; s.resAt = Date.now(); save(); fu = { id: s.id, ans: "better" }; } return H.render(); }
    const e = pending(); if (!e) { fu = null; return H.render(); }
    if (a === "skip") { e.skip = 1; save(); fu = null; return H.render(); }
    e.res = a; e.resAt = Date.now(); save(); fu = { id: e.id, ans: a }; H.render();
  });
  $$("[data-sfopen]", m).forEach((b) => b.onclick = () => { const e = log().find((x) => x.id === b.dataset.sfopen); if (!e) return; H.open(() => { start(e.m, { step: "plan", sym: e.sym || [], feel: e.feel || [], clue: e.clue || [], more: { ...(e.more || {}) }, b: e.b, alt: e.k, tried: (e.tried || []).slice(), saved: true, doc: !!e.doc, note: e.note || "" }); lastId = e.id; }); });
  bindTracker(m);
}

// ---------- Health tab hub, Today button, doctor summary ----------
function hub(pfCount) {
  const L = log().filter((e) => !e.flag && e.d >= isoOff(-6));
  return `<section class="share-box sf-hub"><div><p class="eyebrow">Home nurse</p><h2>How are you feeling?</h2><p class="muted sm">Pick the closest. Each one starts with a quick safety check, then gives you a step-by-step plan.${L.length + (pfCount || 0) ? ` Used ${L.length + (pfCount || 0)} time${L.length + (pfCount || 0) === 1 ? "" : "s"} this week.` : ""}</p></div>
    <div class="sf-hub-b"><button class="btn primary" data-go-pf>Something hurts</button><button class="btn primary" data-go-sf="sick">Feeling sick</button><button class="btn primary" data-go-sf="tired">Wiped out</button></div></section>`;
}
const btn = (cls = "ghost") => `<button class="btn ${cls}" data-go-sf="">Sick or wiped out?</button>`;
const dayS = (iso) => new Date(iso + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
function entryLine(e) {
  const KK = e.m === "tired" ? TKIND : KIND, K = KK[e.k], t = (e.tried || []).map((i) => K?.steps[i]?.[0]).filter(Boolean), M = e.more || {};
  const bits = e.m === "tired" ? ["wiped out", (e.feel || []).filter((x) => x !== "dunno").map((x) => lc(TFL[x])).join(", "), (e.clue || []).length ? `possible causes: ${e.clue.map((x) => lc(TCL[x])).join(" / ")}` : "", e.b != null ? `energy ${BAT[e.b][1].toLowerCase()}` : ""]
    : ["sick", (e.sym || []).map((x) => lc(SL[x])).join(", "), M.dur ? lc(lbl(DUR, M.dur)) : "", M.dir ? lc(lbl(DIR, M.dir)) : "", M.fev && M.fev !== "none" ? `temp ${lbl(FEV, M.fev)}` : "", M.flu ? lc(lbl(FLU, M.flu)) : ""];
  return `- ${dayS(e.d)}: ${[...bits, K && e.k !== "general" ? `my guess: ${K.n.toLowerCase()}` : "", t.length ? `tried: ${t.map(lc).join(" + ")}` : "", e.res ? `later: ${{ better: "better", same: "no change", worse: "worse" }[e.res] || e.res}` : ""].filter(Boolean).join("; ")}.${e.note ? ` Note: ${e.note}` : ""}`;
}
function lines(from) {
  const E = log().filter((e) => !e.flag && e.d >= from), out = [];
  const cnt = (L, KK) => { const c = {}; L.forEach((e) => c[e.k] = (c[e.k] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${KK[k]?.n.toLowerCase() || k} ${n}`).join(", "); };
  const Si = E.filter((e) => e.m === "sick"), Ti = E.filter((e) => e.m === "tired");
  if (Si.length) out.push(`Sick-day check-ins: ${Si.length}. Best guess: ${cnt(Si, KIND)}.`);
  if (Ti.length) { const bs = Ti.filter((e) => e.b != null); out.push(`Fatigue check-ins: ${Ti.length}. Best guess: ${cnt(Ti, TKIND)}.${bs.length ? ` Energy was low or empty ${bs.filter((e) => e.b <= 1).length} of ${bs.length} times.` : ""}`); }
  const D = dlog().filter((x) => x.d >= from && (x.gl || x.pee || x.t.length || x.med.length));
  if (D.length) out.push("Sick-day log:", ...D.slice(-10).map((x) => { const hi = x.t.reduce((a, b) => Math.max(a, +b[1]), 0); return `- ${dayS(x.d)}: ${[x.gl ? `${x.gl} glasses of fluid` : "", x.pee ? `peed ${x.pee} times` : "", hi ? `highest temp ${(TEMPS.find((t) => +t[0] === hi) || [])[1]}°F` : "", x.med.length ? `fever or pain reducer ${x.med.length} time${x.med.length === 1 ? "" : "s"} (${x.med.map(hm).join(", ")})` : ""].filter(Boolean).join(", ")}.`; }));
  const Dc = E.filter((e) => e.doc).slice(-15);
  if (Dc.length) out.push("Sick and fatigue entries I picked for this visit:", ...Dc.map(entryLine));
  const F = log().filter((e) => e.flag && e.d >= from);
  if (F.length) out.push(`Safety flags tapped (sick or fatigue finder): ${F.map((e) => `${e.d} ${((e.m === "tired" ? TIRED_FLAGS : SICK_FLAGS).find((x) => x[0] === e.flag)?.[1] || e.flag).split(",")[0].toLowerCase()}`).join("; ")}.`);
  return out;
}
function docPick(from) {
  const E = log().filter((e) => !e.flag && e.d >= from).slice(-10).reverse();
  if (!E.length) return "";
  return `<div class="pf-pick"><p class="sm"><b>Sick and fatigue entries</b> <span class="muted">Tap to add or remove from the summary.</span></p><div class="pf-opts">${E.map((e) => { const KK = e.m === "tired" ? TKIND : KIND;
    return `<button type="button" class="pf-step${e.doc ? " on" : ""}" role="checkbox" aria-checked="${!!e.doc}" data-sfdk="${esc(e.id)}"><span class="pf-box" aria-hidden="true"></span><span><b>${esc(dayS(e.d))}: ${esc(e.m === "tired" ? "Wiped out" : "Feeling sick")}</b><span class="sm">${esc(KK[e.k]?.n || "")}</span></span></button>`; }).join("")}</div></div>`;
}
function bindPick(m, changed) {
  $$("[data-sfdk]", m).forEach((b) => b.onclick = () => { const e = log().find((x) => x.id === b.dataset.sfdk); if (!e) return; if (e.doc) delete e.doc; else e.doc = 1; save();
    b.classList.toggle("on", !!e.doc); b.setAttribute("aria-checked", !!e.doc); changed?.(); });
}

const qa = () => ({ d, guess, escalate, KIND, TKIND, start });
return { view, bind, start, back, hub, btn, lines, docPick, bindPick, followCard, bindFollow, guess, KIND, TKIND, qa };
};
