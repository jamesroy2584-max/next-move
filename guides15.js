/* Next Move field guides, part 15: Daily care. grp "care". Teeth, washing, dressing, food, water, meds, getting started,
   pacing, sensory needs, routines, equipment and help, and when self-care keeps slipping. Written for low-energy days,
   neurodivergent brains, and disabled bodies. Not medical advice. */
(() => {
const ADA = ["American Dental Association: Home oral care (2 minutes, twice a day, fluoride)", "https://www.ada.org/resources/ada-library/oral-health-topics/home-care"];
const MH = ["MouthHealthy (ADA): Toothbrushes, manual or powered both work", "https://www.mouthhealthy.org/all-topics-a-z/toothbrushes"];
const NASH = ["National Autistic Society: Keeping healthy (sensory-friendly washing and dressing)", "https://www.autism.org.uk/advice-and-guidance/physical-health/keeping-healthy"];
const NAS = ["National Autistic Society: Autism and sensory processing", "https://www.autism.org.uk/advice-and-guidance/about-autism/sensory-processing"];
const NHSAC = ["NHS Autism Central: Personal care", "https://www.autismcentral.nhs.uk/guidance/personal-care"];
const LOTH = ["NHS Lothian: Daily living and sensory differences for autistic adults (PDF)", "https://policyonline.nhslothian.scot/wp-content/uploads/2023/03/ASD_PDP_S2_Daily_Living-Sensory_Differences.pdf"];
const MSFALL = ["National MS Society: Minimizing your risk of falls (bathroom section, PDF)", "https://www.nationalmssociety.org/nationalmssociety/media/msnationalfiles/brochures/brochure-minimizing-your-risk-of-falls.pdf"];
const MSCAN = ["MS Canada: Daily living and energy saving", "https://mscanada.ca/daily-living"];
const NIAFALL = ["National Institute on Aging: Preventing falls at home, room by room", "https://www.nia.nih.gov/health/falls-and-falls-prevention/preventing-falls-home-room-room"];
const MLBATH = ["MedlinePlus: Bathroom safety for adults", "https://medlineplus.gov/ency/patientinstructions/000021.htm"];
const LEEDS = ["Leeds Teaching Hospitals NHS: Energy conservation and daily activities", "https://www.leedsth.nhs.uk/patients/resources/energy-conservation-and-daily-activities/"];
const WAYNE = ["Wayne State University OT: Energy conservation for daily living (PDF)", "https://applebaum.wayne.edu/occupational-therapy/resources/lifestyle_-_energy_conservation_techniques_for_daily_living.pdf"];
const MYPLATE = ["MyPlate (USDA): Healthy eating for adults", "https://www.myplate.gov/tip-sheet/healthy-eating-adults"];
const CDCW = ["CDC: About water and healthier drinks", "https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/"];
const NIHW = ["NIH News in Health: Hydrating for health", "https://newsinhealth.nih.gov/2023/05/hydrating-health"];
const NIAMED = ["National Institute on Aging: Taking medicines safely", "https://www.nia.nih.gov/health/medicines-and-medication-management/taking-medicines-safely-you-age"];
const MLROUT = ["MedlinePlus: Taking medicine at home, create a routine", "https://medlineplus.gov/ency/patientinstructions/000613.htm"];
const MLORG = ["MedlinePlus: Keeping your medicines organized (missed doses)", "https://medlineplus.gov/ency/patientinstructions/000600.htm"];
const CHEF = ["CHADD: Executive function skills", "https://chadd.org/about-adhd/executive-function-skills/"];
const CHHAB = ["CHADD: Habits and routines with adult ADHD (PDF)", "https://chadd.org/wp-content/uploads/2018/06/ATTN_02_16_ADHDAndHabits.pdf"];
const CCBD = ["Cleveland Clinic: Body doubling for ADHD", "https://health.clevelandclinic.org/body-doubling-for-adhd"];
const CDCPACE = ["CDC: Managing ME/CFS (pacing and the energy envelope)", "https://www.cdc.gov/me-cfs/management/index.html"];
const CDCPEM = ["CDC: Strategies to prevent worsening of symptoms (pacing)", "https://www.cdc.gov/me-cfs/hcp/clinical-care/treating-the-most-disruptive-symptoms-first-and-preventing-worsening-of-symptoms.html"];
const AMMES = ["American ME and CFS Society: Pacing", "https://ammes.org/pacing/"];
const AOTA = ["AOTA: What is occupational therapy?", "https://www.aota.org/about/what-is-ot"];
const MDME = ["Medicare.gov: Coverage of durable medical equipment (PDF)", "https://www.medicare.gov/publications/11045-medicare-coverage-of-dme-and-other-devices.pdf"];
const MCOM = ["Medicare.gov: Commode chairs coverage", "https://www.medicare.gov/coverage/commode-chairs"];
const ELDER = ["Eldercare Locator: local aging and disability help, 1-800-677-1116", "https://eldercare.acl.gov/home"];
const H211 = ["211: Local help for bills, food, and services", "https://211.org/"];
const NIMHD = ["NIMH: Depression", "https://www.nimh.nih.gov/health/publications/depression"];
const NIMHH = ["NIMH: My mental health, do I need help?", "https://www.nimh.nih.gov/health/publications/my-mental-health-do-i-need-help"];
const L988 = ["988 Suicide & Crisis Lifeline", "https://988lifeline.org/"];

const NOTE = "Not medical advice. Your care team's plan wins.";
const M = (o) => ({ head: ["cantstart", "overwhelmed", "fine"], loc: ["home", "bed"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "self care", "self-care", "adl", "adls", "daily care", "hygiene", "routine"])] });

window.GUIDES = window.GUIDES || [];
window.GUIDES.push(
{
  id: "carestart", grp: "care", title: "Daily Care: The Floor", short: "The minimum that keeps you okay, in order", mins: 5, e: 1,
  voice: "On a bad day you're not trying to win. You're trying to stay above the floor.",
  callouts: ["Meds on time.", "Water and something to eat.", "Teeth, or at least a rinse.", "Clean the spots that matter."],
  steps: [
    "Pick your floor: the few things that keep you safe and okay even on the worst day. For most people that's meds, water, food, teeth, toilet, and some rest.",
    "Order matters. Meds first (they're time-sensitive), then water and food, then teeth, then a quick clean.",
    "Write each floor item a bad-day version. Teeth: a fluoride rinse. Shower: a washcloth on face, pits, and privates. Food: a no-cook plate.",
    "Put the list where you'll see it: bathroom mirror, phone lock screen, or as repeating tasks here.",
    "Hit the floor first. Anything above it is a bonus, not a requirement.",
    "Good day? Do the full versions. Bad day? Floor only, and that counts as a full win.",
    NOTE
  ],
  shortcut: "Floor first: meds, water, food, teeth, quick clean. Everything else is extra credit.",
  avoid: ["Don't skip the whole thing because you can't do the full version.", "Don't measure yourself against a good-day you.", "Don't stack your floor so high it stops being a floor."],
  sources: [WAYNE, LEEDS, NIMHD],
  m: M({ head: ["overwhelmed", "cantstart", "scattered"], fuel: [1], body: [2, 3], kw: ["where do i start", "basic needs", "bare minimum", "taking care of myself", "cant take care of myself", "falling apart", "neglecting myself", "low energy day"] })
},
{
  id: "careteeth", grp: "care", title: "Teeth When It's Hard", short: "Two minutes, twice a day, any way that works", mins: 4, e: 1,
  voice: "Your teeth don't care where you brush them. They care that it happens.",
  callouts: ["Fluoride toothpaste, pea-sized.", "Soft brush. Powered is fine.", "Two minutes: 30 seconds a side.", "Too tired? Rinse with fluoride."],
  steps: [
    "Aim for twice a day, two minutes each, with fluoride toothpaste and a soft brush. Manual or powered both work.",
    "Two minutes is about 30 seconds for each quarter of your mouth. A song or a phone timer handles the counting.",
    "Sit down to do it. On the bed with a cup to spit in counts. So does the shower.",
    "Hate the taste or foam? Try a mild or unflavored toothpaste. Hate the feel? Try a different brush head or a powered brush.",
    "Can't manage it tonight? Rinse with water or a fluoride rinse, and brush in the morning. Once is better than none.",
    "Clean between teeth once a day when you can. Floss picks are easier one-handed.",
    "Keep a second kit where you crash: a brush, a tube, and a cup by the bed or couch."
  ],
  shortcut: "Kit by the bed. Two-minute song. Rinse if that's all you've got.",
  avoid: ["Don't scrub hard. Soft and thorough beats hard and fast.", "Don't skip both brushings because you missed one.", "Don't brush right after something acidic. Rinse with water and wait a bit."],
  sources: [ADA, MH, NASH],
  m: M({ kw: ["teeth", "brush teeth", "brushing teeth", "toothbrush", "toothpaste", "floss", "dental", "teeth not brushed", "havent brushed"] })
},
{
  id: "carebathe", grp: "care", title: "Getting Clean Without Wiping Out", short: "Sit, keep it lukewarm, and spot-clean between", mins: 15, e: 2,
  voice: "A shower that knocks you out for the afternoon isn't a win. Clean, then rest, is.",
  callouts: ["Shower chair or bench.", "Handheld sprayer.", "Lukewarm, not hot.", "Robe to dry off sitting down."],
  steps: [
    "Shower when you have the most energy, or right before bed so you can rest after. Don't schedule it when you're rushed.",
    "Sit. A shower chair or tub transfer bench saves energy and lowers fall risk. Add a nonslip mat and grab bars, not towel racks.",
    "Keep water lukewarm. Hot water can make fatigue and heat-sensitive symptoms worse for a while.",
    "Set everything within reach before you start: soap, shampoo, washcloth, towel. A long-handled sponge reaches feet and back.",
    "Short on energy? Spot-clean: face, armpits, privates, and feet with a washcloth at the sink. That's a real wash.",
    "Dry off sitting down in a terry robe instead of rubbing with a towel. Then rest before you get dressed.",
    "Full showers two or three times a week with spot-cleaning between works for many people. You pick the rhythm. " + NOTE
  ],
  shortcut: "Seated, lukewarm, everything in reach. Washcloth days count.",
  avoid: ["Don't use a towel bar to pull yourself up.", "Don't take long hot showers on a heat-sensitive day.", "Don't lock the bathroom door if falls are a risk."],
  sources: [MSFALL, MSCAN, NIAFALL, MLBATH],
  m: M({ body: [2, 3], kw: ["shower", "bath", "bathe", "bathing", "wash", "hygiene", "smell", "stink", "havent showered", "need a shower", "shower chair", "wash my hair"] })
},
{
  id: "caredress", grp: "care", title: "Getting Dressed on Low Energy", short: "Lay it out, sit down, bottom half first", mins: 10, e: 1,
  voice: "Getting dressed is a workout nobody counts. Make it a short one.",
  callouts: ["Lay clothes out the night before.", "Sit to dress.", "Pull-on and slip-on.", "Reacher and long shoehorn."],
  steps: [
    "Lay out tomorrow's clothes tonight, all in one spot near where you dress.",
    "Sit down to dress and undress. Bed edge with feet flat, or a sturdy chair with arms.",
    "Do your bottom half first while you have the most energy. Pull underwear and pants to your knees, then stand once to pull both up.",
    "Bring your foot to you instead of bending: cross it over your knee or rest it on a stool.",
    "Pick easy clothes: elastic waists, front openings, soft fabrics, slip-on shoes or elastic laces.",
    "If one side is weaker or sore, dress that side first and undress it last.",
    "Tools that help: a reacher, a sock aid, a long-handled shoehorn, a button hook. An OT can show you which ones fit you."
  ],
  shortcut: "Clothes out tonight. Sit. Bottom half first. Slip-on shoes.",
  avoid: ["Don't stand on one leg to pull on pants.", "Don't fight buttons on a bad hand day. Pick a pull-over.", "Don't dress in a hot, steamy bathroom right after a shower."],
  sources: [LEEDS, WAYNE, NASH],
  m: M({ body: [2, 3], kw: ["dressed", "get dressed", "getting dressed", "clothes", "pajamas", "socks", "shoes", "still in pajamas"] })
},
{
  id: "careeat", grp: "care", title: "Eating Enough, On a Schedule", short: "Eat by the clock, not by hunger", mins: 5, e: 1,
  voice: "If your body forgets to tell you it's hungry, let your phone do it.",
  callouts: ["Alarm for meals.", "Protein at each meal.", "Safe foods on hand.", "Snacks within reach."],
  steps: [
    "Don't wait to feel hungry. Many people miss those signals, especially on low-energy or ND days. Eat by the clock instead.",
    "Set three meal alarms and one or two snack alarms. When one goes off, eat something, even something small.",
    "Build plates loosely: some protein, some carbs, something fresh. Over a day, aim for variety across food groups.",
    "Keep a short list of safe foods you'll actually eat on a bad day, and keep them stocked.",
    "Put grab-and-eat options where you sit: nuts, cheese sticks, crackers, fruit, a shake.",
    "Cook once, eat three times. Make a double batch on a good day and freeze portions.",
    "Have a food plan for a condition, like low-FODMAP? Keep your safe list inside it, and ask a dietitian to help you build it."
  ],
  shortcut: "Meal alarms, a safe-food list, and snacks within reach.",
  avoid: ["Don't skip meals and then rely on willpower.", "Don't start a big recipe when you're already starving.", "Don't let fear of eating perfectly stop you from eating at all."],
  sources: [MYPLATE, NAS, NHSAC],
  m: M({ head: ["hungry", "cantstart"], kw: ["eat", "eating", "food", "meal", "meals", "hungry", "forgot to eat", "skipped meals", "havent eaten", "appetite", "safe foods", "nutrition"] })
},
{
  id: "carewater", grp: "care", title: "Drink Enough Water", short: "Keep it in reach, sip on a schedule", mins: 2, e: 1,
  voice: "Low energy is sometimes just low water. It's the cheapest thing on this list to fix.",
  callouts: ["Big bottle in reach.", "Sip on the hour.", "Refill points.", "Hot day? Drink more."],
  steps: [
    "Keep a big bottle where you sit, filled, every day. You'll drink more if you don't have to get up.",
    "Tie sips to things you already do: every alarm, every bathroom trip, every time you sit back down.",
    "Rough average for total fluids is about 9 cups a day for women and 13 for men. Food counts too. Heat and activity raise it.",
    "Plain water, unsweetened tea, coffee, sparkling water, and milk all count. Go easy on sugary drinks.",
    "Hot day or heat-sensitive? Drink before you're thirsty and keep it cold.",
    "Pale yellow pee is a decent sign you're on track. Dark yellow means drink more.",
    "Have a heart or kidney condition, or a fluid limit? Follow that plan instead. " + NOTE
  ],
  shortcut: "Full bottle in reach. Sip every time you sit down.",
  avoid: ["Don't wait for thirst on a hot day.", "Don't count energy drinks as water.", "Don't chug a huge amount at once to catch up."],
  sources: [CDCW, NIHW],
  m: M({ kw: ["water", "drink", "drinking water", "hydrate", "hydration", "thirsty", "dehydrated", "havent had water"] })
},
{
  id: "caremeds", grp: "care", title: "Meds Every Day, No Guessing", short: "Pillbox, anchor habit, and a missed-dose rule", mins: 10, e: 1,
  voice: "You shouldn't have to remember whether you took it. The pillbox remembers for you.",
  callouts: ["Weekly pillbox.", "Next to something you never skip.", "Phone alarm.", "Up-to-date med list."],
  steps: [
    "Fill a weekly pillbox once a week, same day, same time. Morning and evening rows if you need them.",
    "Keep it next to something you never skip: the coffee maker, your toothbrush, the dog's food. That habit becomes the reminder.",
    "Set a phone alarm for each dose time. Turn the alarm off only after the pill is in your mouth.",
    "Not sure if you took it? The pillbox answers. If the slot is empty, you took it.",
    "Know your missed-dose rule for each med. For many meds, you skip it and take the next one on time. Never double up unless your doctor or pharmacist says to.",
    "Keep a med list with names, doses, and times in your wallet and phone. Bring it to every appointment.",
    "Ask your pharmacist to line up refill dates so you make one trip instead of five. Never stop a med suddenly without asking. " + NOTE
  ],
  shortcut: "Pillbox by the coffee maker, alarm on your phone, list in your wallet.",
  avoid: ["Don't double a dose to catch up unless you've been told to.", "Don't take meds in the dark.", "Don't stop a prescription on your own because you feel better."],
  sources: [NIAMED, MLROUT, MLORG],
  m: M({ kw: ["meds", "medication", "medicine", "pills", "pill", "pillbox", "forgot my meds", "missed dose", "meds not taken", "refill", "prescription"] })
},
{
  id: "carestuck", grp: "care", title: "When You Can't Make Yourself Do It", short: "For when knowing isn't the problem", mins: 5, e: 1,
  voice: "You know you should shower. Knowing was never the problem. Starting is.",
  callouts: ["Make it smaller.", "Someone nearby.", "Pair it with something good.", "Remove one step."],
  steps: [
    "This is common with ADHD, autism, depression, chronic illness, and pain. It's about starting, not about caring.",
    "Make it smaller until it's silly: put the toothbrush in your hand. Turn the shower on. That's the whole task for now.",
    "Get company. Having someone nearby, in the room or on a call, makes starting easier for a lot of people. It's called body doubling.",
    "Pair it with something you like: a podcast only during showers, a favorite song only while brushing.",
    "Remove one step. Toothpaste already on the brush. Clothes already out. Shower chair already in.",
    "Use a cue, not willpower: \"After coffee, I brush.\" Same place, same time, every day.",
    "Done? Mark it here. Seeing it checked off is a small reward, and small rewards add up."
  ],
  shortcut: "Make it tiny, get company, remove one step.",
  avoid: ["Don't call it laziness. It isn't.", "Don't wait to feel motivated. Start first and the motivation tends to follow.", "Don't turn one missed day into a missed week."],
  sources: [CHEF, CHHAB, CCBD],
  m: M({ head: ["cantstart", "overwhelmed", "scattered"], kw: ["no motivation", "unmotivated", "cant make myself", "cant get started", "executive function", "executive dysfunction", "avoiding", "putting it off", "body doubling", "lazy"] })
},
{
  id: "carepace", grp: "care", title: "Energy Budget: Pacing Your Day", short: "Spend energy on purpose, rest before the crash", mins: 5, e: 1,
  voice: "Push-and-crash feels productive on day one. By day three it's running your life.",
  callouts: ["Know your limit.", "Rest before you're spent.", "Split big tasks.", "Sit when you can."],
  steps: [
    "Energy is a budget. Every task costs some, including showering, eating, and talking. Bad days start with less.",
    "Find your limits with a quick log for a week or two: what you did, how long, and how you felt later and the next day.",
    "Rest before you're spent, not after. Short breaks before fatigue peaks prevent the big crash.",
    "Split big tasks into short pieces with rest between. Showering and getting dressed can be two separate events.",
    "Spread heavy and light tasks across the day and the week. One big outing a day is plenty.",
    "Sit whenever you can. Sitting saves a lot of energy over standing.",
    "Plan extra rest before and after a big day, like an appointment or a holiday. " + NOTE
  ],
  shortcut: "Log it, split it, sit down, rest before the crash.",
  avoid: ["Don't spend a good day doing everything. You'll pay for it tomorrow.", "Don't wait until you're wiped out to stop.", "Don't stack two big tasks on one day."],
  sources: [CDCPACE, CDCPEM, AMMES, LEEDS],
  m: M({ fuel: [1], body: [2, 3], head: ["overwhelmed", "fine"], kw: ["pacing", "pace", "energy", "fatigue", "tired", "exhausted", "crash", "burnout", "spoons", "wiped out", "no energy", "energy budget"] })
},
{
  id: "caresense", grp: "care", title: "Sensory-Friendly Self-Care", short: "Change the product, not the person", mins: 5, e: 1,
  voice: "If the shower feels like needles and the toothpaste burns, the problem is the product, not you.",
  callouts: ["Unscented everything.", "Swap water for a washcloth or bath.", "Soft fabrics, no tags.", "Dim light, quiet room."],
  steps: [
    "Notice what's hard and why: the water, the noise, the smell, the texture, the light, or the temperature.",
    "Keep a short note for a week of what bothered you. Patterns show up fast.",
    "Swap the trigger: unscented soap and shampoo, mild or unflavored toothpaste, a softer brush, a bath instead of a shower spray.",
    "Change the room: dim the light, close the door, wear earplugs, warm the bathroom first.",
    "Clothes: soft fabrics, no tags, the same comfy items on repeat. That's a valid choice.",
    "Make a calm kit: headphones, a weighted blanket, a fidget, whatever helps you reset after.",
    "If sensory stuff blocks daily care a lot, an occupational therapist can do a sensory assessment and build a plan with you."
  ],
  shortcut: "Find the trigger, swap the product, change the room.",
  avoid: ["Don't force through overload. Stop and reset.", "Don't let anyone call your sensory needs picky.", "Don't buy ten new products at once. Change one thing at a time."],
  sources: [NAS, NASH, NHSAC, LOTH],
  m: M({ head: ["anxious", "overwhelmed", "scattered"], kw: ["sensory", "overload", "autism", "autistic", "texture", "noise", "too loud", "smell", "tags", "scratchy", "meltdown", "shutdown"] })
},
{
  id: "careroutine", grp: "care", title: "A Routine That Survives Bad Days", short: "Three sizes of the same routine", mins: 10, e: 1,
  voice: "A routine that only works on good days isn't a routine. It's a wish.",
  callouts: ["Same cue, same order.", "Checklist where you do it.", "Three sizes: tiny, normal, full.", "Restart, don't restart over."],
  steps: [
    "Pick one routine to start: morning or bedtime. Not both.",
    "Anchor it to a cue you already have: waking up, coffee, the evening news, letting the dog out.",
    "Write the steps in order on a checklist and put it where you do them. Laminate it or tape it to the mirror.",
    "Make three sizes. Tiny: meds, water, rinse. Normal: add teeth and a washcloth. Full: shower, dressed, breakfast.",
    "Each morning, pick the size that fits your energy, not the one you think you should do.",
    "Set phone alarms to start and to switch tasks. A timer per step helps if time slips away from you.",
    "Missed a day? Pick back up at the next cue. One missed day doesn't reset anything."
  ],
  shortcut: "One cue, one checklist, three sizes. Pick the size that fits today.",
  avoid: ["Don't build a 15-step routine on day one.", "Don't make a missed day mean you failed.", "Don't hide the checklist in an app you never open."],
  sources: [CHHAB, LOTH, CHEF],
  m: M({ head: ["scattered", "cantstart", "fine"], kw: ["routine", "morning routine", "bedtime routine", "habit", "habits", "schedule", "checklist", "consistency", "every day"] })
},
{
  id: "carehelp", grp: "care", title: "Tools and Help for Daily Care", short: "Equipment, an OT, and who to call", mins: 10, e: 1,
  voice: "Using a shower chair isn't giving up. It's how you keep showering.",
  callouts: ["Shower chair and grab bars.", "Reacher, sock aid, long sponge.", "Ask for an OT referral.", "Call 855-937-2372."],
  steps: [
    "Ask your doctor for an occupational therapy referral. An OT looks at how you bathe, dress, and eat, then suggests tools and easier methods.",
    "Common tools: shower chair or transfer bench, grab bars, handheld shower, long-handled sponge, reacher, sock aid, raised toilet seat, electric toothbrush.",
    "Coverage varies. Original Medicare Part B covers some equipment, like commode chairs, with a doctor's order. Bath seats and grab bars usually aren't covered. Check your plan before you buy.",
    "Call the Eldercare Locator at 1-800-677-1116, or search it online. It connects you to your local Area Agency on Aging or Aging and Disability Resource Center, which can point you to in-home help, equipment, and meals. Many serve younger disabled adults too. 211 is another way in.",
    "Ask about in-home personal care. Some programs help with bathing, meal prep, and housekeeping if you qualify.",
    "Let family help with the parts that cost the most energy, like washing your hair or filling the pillbox. Save your energy for the parts you want to do yourself.",
    NOTE
  ],
  shortcut: "Get an OT referral and call 855-937-2372.",
  avoid: ["Don't wait for a fall before adding grab bars.", "Don't use towel racks as grab bars.", "Don't buy expensive equipment before an OT or your plan weighs in."],
  sources: [AOTA, MDME, MCOM, ELDER, H211],
  m: M({ who: ["alone", "family"], kw: ["help at home", "equipment", "shower chair", "grab bar", "reacher", "occupational therapy", "ot", "home health", "aide", "caregiver", "disability services", "adrc", "medicare equipment"] })
},
{
  id: "caredip", grp: "care", title: "When Self-Care Keeps Slipping", short: "When it's been weeks, check what's underneath", mins: 5, e: 1,
  voice: "When the basics slide for weeks, sometimes it's a habit problem. Sometimes it's a health problem. It's worth checking.",
  callouts: ["Count the weeks.", "Check the signs.", "Tell someone.", "Call or text 988 if it's dark."],
  steps: [
    "A bad day or a bad week happens to everyone. Basics slipping most days for two weeks or more is worth a closer look.",
    "Depression often shows up as trouble with daily tasks, not just sadness: low energy, sleep and appetite changes, trouble deciding, losing interest.",
    "Other things can cause it too: pain, a flare, a medication change, burnout, grief, or an infection. Fatigue isn't always mood.",
    "Tell one person: your doctor, your partner, or a friend. Say it plainly: \"I haven't been able to shower or eat right for a few weeks.\"",
    "Bring it up at your next appointment, or call sooner. Ask: \"Could this be depression, a med side effect, or my condition?\"",
    "Until then, go back to the floor: meds, water, food, teeth. Lower the bar. That isn't quitting.",
    "Thoughts of death or suicide? Call or text 988 now. If you're in immediate danger, call 911. " + NOTE
  ],
  shortcut: "Two weeks of slipping? Tell your doctor. Dark thoughts? 988.",
  avoid: ["Don't wait it out for months.", "Don't assume it's a character flaw.", "Don't stop or change meds on your own to fix it."],
  sources: [NIMHD, NIMHH, L988],
  m: M({ head: ["lonely", "overwhelmed", "cantstart"], fuel: [1], kw: ["depressed", "depression", "cant function", "not functioning", "given up", "dont care anymore", "weeks", "slipping", "falling apart", "hopeless", "numb"] })
}
);
})();
