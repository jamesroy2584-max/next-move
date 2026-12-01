/* Nurse & coach guides (v107). Built for fatigue and slow processing: fewer choices, decided ahead. Not medical advice. */
(() => {
const CCDF = ["Cleveland Clinic: 8 signs of decision fatigue and how to cope", "https://health.clevelandclinic.org/decision-fatigue"];
const CCDT = ["Cleveland Clinic Newsroom: Tips for combating decision fatigue", "https://newsroom.clevelandclinic.org/2024/11/04/tips-for-combating-decision-fatigue"];
const MCC = ["Cleveland Clinic: Understanding mental load", "https://health.clevelandclinic.org/mental-load"];
const MSTF = ["MS Trust: MS fatigue (pacing, planning, prioritising)", "https://mstrust.org.uk/a-z/fatigue"];
const MSTP = ["MS Trust podcast: MS fatigue, the boom and bust cycle", "https://mstrust.org.uk/information-support/podcasts/ms-fatigue-practical-strategies-living-well-limited-energy"];
const CDCPACE = ["CDC: Managing ME/CFS (pacing and the energy envelope)", "https://www.cdc.gov/me-cfs/management/index.html"];
const LEEDS = ["Leeds Teaching Hospitals NHS: Energy conservation and daily activities", "https://www.leedsth.nhs.uk/patients/resources/energy-conservation-and-daily-activities/"];
const SFBR = ["Sleep Foundation: Bedtime routines for adults", "https://www.sleepfoundation.org/sleep-hygiene/bedtime-routine-for-adults"];
const SFHY = ["Sleep Foundation: Sleep hygiene", "https://www.sleepfoundation.org/sleep-hygiene"];
const BHBA = ["Berkshire Healthcare NHS: Behavioural activation for long-term health conditions (PDF)", "https://www.berkshirehealthcare.nhs.uk/media/acoon0wk/behavioural-activation-workbook.pdf"];
const GMBA = ["Greater Manchester Mental Health NHS: Behavioural activation", "https://www.gmmh.nhs.uk/behavioural-activation/"];
const CHHAB = ["CHADD: Habits and routines with adult ADHD (PDF)", "https://chadd.org/wp-content/uploads/2018/06/ATTN_02_16_ADHDAndHabits.pdf"];
const CHEF = ["CHADD: Executive function skills", "https://chadd.org/about-adhd/executive-function-skills/"];
const CDCW = ["CDC: About water and healthier drinks", "https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/"];
const MLROUT = ["MedlinePlus: Taking medicine at home, create a routine", "https://medlineplus.gov/ency/patientinstructions/000613.htm"];

const NOTE = "Not medical advice. Your care team's plan wins.";
const M = (o) => ({ head: ["cantstart", "overwhelmed"], loc: ["home", "bed"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "coach", "nurse", "help me decide", "tell me what to do", "guide me"])] });

window.GUIDES = window.GUIDES || [];
window.GUIDES.push(
{
  id: "coachpick", grp: "coach", title: "Can't Decide? Let It Pick", short: "When every choice feels like a riddle", mins: 2, e: 1,
  voice: "Deciding costs energy too. On a low day, hand the choice to something else and spend what's left on doing.",
  callouts: ["Tap \"Just tell me what to do\" on Today.", "Done, Not this one, or Break. That's all.", "No reasons needed to pass on one."],
  steps: [
    "Notice the stall: staring at the list, reopening the same app, or \"fries or salad\" feeling hard. That's decision fatigue, not laziness.",
    "Go to Today and tap \"Just tell me what to do.\" It shows one task, picked from what fits your time, energy, and place right now.",
    "Can't face it? Tap \"Not this one.\" No guilt, no reason. It picks the next one.",
    "Do it badly if you have to. Started counts.",
    "Tap Done. It picks the next one, and it'll call a break for you before you crash.",
    "Bigger choices (money, doctors, plans): write the two options down and decide tomorrow morning after you eat. Tired brains make worse calls.",
    "Take choices off the table for good: same breakfast, same meds time, same few outfits. Every fixed thing is one less decision."
  ],
  shortcut: "Tap \"Just tell me what to do,\" then do what it says or tap Not this one. Big decisions wait until you've slept and eaten.",
  avoid: ["Don't scroll your whole list looking for the perfect task.", "Don't make big decisions when you're wiped.", "Don't argue with the pick. Pass or do it."],
  sources: [CCDF, CCDT, MCC],
  m: M({ head: ["cantstart", "overwhelmed", "scattered"], fuel: [1, 2], kw: ["cant decide", "can't decide", "decision fatigue", "too many choices", "what should i do", "dont know what to do", "don't know where to start", "pick for me", "paralyzed", "stuck"] })
},
{
  id: "coachcrash", grp: "coach", title: "Crash Day: The Day After Overdoing It", short: "You had a good day and now you're paying", mins: 5, e: 1,
  voice: "This is the bust half of boom and bust. Today's job is recovery, and recovery counts as a full day's work.",
  callouts: ["Floor only: meds, water, food, toilet, rest.", "Stay cool. Heat makes MS fatigue worse.", "Rest in 20-minute blocks, and note what tipped you over."],
  steps: [
    "Name it: \"This is a crash day.\" That takes the guilt off. You didn't fail; you spent tomorrow's energy yesterday.",
    "Floor only today: meds on time, water, something easy to eat, toilet, rest. Everything else moves to tomorrow. Use Skip or Snooze freely.",
    "Rest in short planned blocks: 20 minutes lying down, somewhere cool, before you're totally out, not after.",
    "Keep cool. Heat makes MS fatigue worse. Fan, cold drink, cool room.",
    "If you must do one thing, sit for it and do half.",
    "Before bed, one line in your notes: what did I do the day before the crash? That's your too-much line.",
    "Next good day, stop at about 70% of that, even if you feel great. That's the hard part, and the part that works.",
    "If a crash comes with a new symptom, or an old one clearly worse for more than 24 hours, read Relapse or Not and call your neurologist.",
    NOTE
  ],
  shortcut: "Floor only, rest in 20-minute blocks, stay cool. Next good day, stop at 70%.",
  avoid: ["Don't try to catch up today.", "Don't push through to prove you're fine.", "Don't spend the next good day doing everything you missed."],
  sources: [MSTF, MSTP, CDCPACE, LEEDS],
  m: M({ head: ["overwhelmed", "cantstart"], fuel: [1], body: [2, 3], kw: ["crash", "crashed", "overdid it", "overdo", "paying for it", "boom and bust", "wiped", "wrecked", "exhausted", "day after", "push crash"] })
},
{
  id: "nursecheck", grp: "coach", title: "Daily Nurse Check: 2 Minutes", short: "A quick body scan and when to call someone", mins: 2, e: 1,
  voice: "A nurse doesn't ask how you feel in general. She checks specific things. Do the same, once a day, same time.",
  callouts: ["Meds taken? Water and food in?", "Pain number, compared to your normal.", "Fever or anything new? Write it down. New or worse 24 hours or more: call."],
  steps: [
    "Pick a time and stick to it, like right after morning meds. The Check in button covers most of this.",
    "Meds: taken? If you missed one, check the label or call your pharmacist. Don't double up unless they say to.",
    "Water and food: had a drink and something to eat in the last few hours? Dark pee means drink more.",
    "Pain: number from 0 to 10. Same as usual, or higher? Log it in the pain tracker if it's up.",
    "Body: anything new? Numbness, weakness, vision change, balance worse, bladder or bowel change, or a fever?",
    "Skin: any red spot that stays red after you press it, especially where you sit or lie? Change position more and tell your doctor if it doesn't fade.",
    "Mood and head: foggy, low, anxious? Pick one small fix (rest, food, breathe, text someone).",
    "When to call: 911 for sudden one-sided weakness, face drooping, trouble speaking, worst headache, chest pain, or trouble breathing. Neurologist today for new or clearly worse symptoms lasting 24 hours or more without a fever or infection. Fever or burning when you pee: call your doctor; infections can make MS symptoms flare.",
    NOTE
  ],
  shortcut: "Meds, water, food, pain number, anything new, skin, mood. New or worse for 24 hours or more: call. Sudden one-sided stuff: 911.",
  avoid: ["Don't compare to your best day; compare to your normal.", "Don't sit on a new symptom for a week to see.", "Don't double a missed dose without asking."],
  sources: [MLROUT, CDCW, MSTF],
  m: M({ head: ["fine", "overwhelmed"], body: [2, 3], kw: ["check on me", "body check", "how am i doing", "should i call", "call the doctor", "nurse check", "daily check", "symptom check", "body scan", "new symptom"] })
},
{
  id: "coachmorning", grp: "coach", title: "Foggy Morning: The First Hour", short: "Get moving with zero decisions", mins: 10, e: 1,
  voice: "Mornings with fog are not the time to plan. The plan was made last night. You just follow it.",
  callouts: ["Meds and a full glass of water first.", "Cane in reach. Sit a minute before you stand.", "Same easy breakfast, then check in."],
  steps: [
    "Before you sit up: three slow breaths. Feet on the floor, sit on the edge for a minute so your balance catches up. Cane where you can reach it.",
    "Meds and a full glass of water. Keep both next to the bed or by the coffee so you don't have to find anything.",
    "Something easy to eat. Same breakfast most days is a feature, not a rut.",
    "Toilet and a quick wash. Washcloth counts. Sitting counts.",
    "Now tap Check in. Fog lifts a bit after food and water, so your answers are more honest.",
    "Tap \"Just tell me what to do\" and do the first one it picks.",
    "Fog not lifting after an hour, or worse than usual for days? Note it for your neurologist. Bad sleep, heat, infection, and some meds can all add to fog.",
    NOTE
  ],
  shortcut: "Breathe, sit a minute, meds and water, easy breakfast, wash, then check in and let it pick.",
  avoid: ["Don't open email or news first.", "Don't stand up fast.", "Don't decide your whole day before you've eaten."],
  sources: [CHHAB, CHEF, MSTF],
  m: M({ head: ["cantstart", "scattered"], fuel: [1, 2], sleep: [1, 2], kw: ["morning", "foggy", "brain fog", "cant get going", "can't get up", "wake up", "first thing", "morning routine", "groggy"] })
},
{
  id: "coachevening", grp: "coach", title: "Evening Shutdown: Set Up Tomorrow", short: "Ten minutes tonight so the morning needs no decisions", mins: 10, e: 1,
  voice: "Tonight's you has more brain than tomorrow morning's you. Let tonight make the choices.",
  callouts: ["Clothes set out for the morning.", "Water bottle and meds ready to go.", "Brain dump, then pick tomorrow's first task."],
  steps: [
    "Start 30 to 60 minutes before bed. Same time each night helps.",
    "Look at tomorrow: anything due, any appointments? Put the one thing that matters most on your list with today's date as Tomorrow.",
    "Set out the morning kit: meds, a full water bottle, clothes, cane, keys or phone charger.",
    "Brain dump: everything still rattling around goes on paper or into the app. Writing a to-do list before bed can help you fall asleep faster.",
    "Quick look at your body: pain number, anything new? If something's off, write it down for the morning nurse check.",
    "Screens down, lights low, room cool. Cool matters more with MS.",
    "Last thing: tell yourself one thing you got done today. Rest days count.",
    NOTE
  ],
  shortcut: "Pick tomorrow's first task, set out meds, water, clothes, and cane, dump your head on paper, lights low.",
  avoid: ["Don't plan the whole week at 11 PM.", "Don't skip setting out meds; that's the one that saves you.", "Don't scroll in bed."],
  sources: [SFBR, SFHY, CHHAB],
  m: M({ head: ["sleep", "overwhelmed", "scattered"], kw: ["evening", "bedtime", "night routine", "tomorrow", "plan tomorrow", "wind down", "shut down", "before bed", "set up"] })
},
{
  id: "coachweek", grp: "coach", title: "Weekly Coach Talk: 10 Minutes", short: "Look back, plan small, be fair to yourself", mins: 10, e: 1,
  voice: "Once a week, step back. Not to judge the week. To learn what your body is telling you and plan around it.",
  callouts: ["Look back: what went OK, and when you crashed.", "Sit down and have a drink first.", "Plan two or three small things, not ten."],
  steps: [
    "Pick a day and time: Sunday afternoon, sitting down, after you've eaten. Make it a repeating task here.",
    "Open Health history. Glance at your pain, sleep, and mood over the week. Look for one pattern, not ten.",
    "Question 1: What went OK? Write at least one thing. Survived a hard week counts.",
    "Question 2: When did I crash, and what came the day before? That's your pacing lesson.",
    "Question 3: What's one thing I've been putting off that would make next week easier? Break it into a 15-minute first step and add it.",
    "Plan two or three things for the week: one you need to do, one routine thing, one you'd enjoy. Give each a day.",
    "Anything health-wise trending worse over the week? Add \"Call the neurologist\" or note it for your next visit. The doctor summary in Health has it ready.",
    NOTE
  ],
  shortcut: "Sunday, sitting, fed. What went OK, when did I crash and why, one thing to make next week easier. Plan two or three small things.",
  avoid: ["Don't grade yourself against a healthy person's week.", "Don't plan more than three new things.", "Don't skip it after a bad week; that's when it helps most."],
  sources: [BHBA, GMBA, MSTF],
  m: M({ head: ["overwhelmed", "lonely", "fine"], kw: ["weekly", "week review", "review", "plan my week", "goals", "life coach", "coach", "progress", "how did i do", "reflection", "motivation"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
