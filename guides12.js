/* Next Move field guides, part 12: Living with MS. grp "ms". Mainly National MS Society, checked against MSIF, NHS, MS Trust, MS Society UK, NINDS, and the VA MS Centers of Excellence. Generic drug names only. Not medical advice. */
(() => {
const NM = "https://www.nationalmssociety.org/";
const N = (t, p) => ["National MS Society: " + t, NM + p];
const WHAT = N("What is MS?", "understanding-ms/what-is-ms");
const TYPES = N("Types of MS", "understanding-ms/what-is-ms/types-of-ms");
const NEWDX = N("Newly diagnosed", "understanding-ms/newly-diagnosed");
const DXU = N("Understanding your diagnosis", "understanding-ms/newly-diagnosed/understanding-your-diagnosis");
const SYM = N("MS symptoms (full list)", "understanding-ms/what-is-ms/ms-symptoms");
const NAV = N("Get MS support: MS Navigator, 1-800-344-4867", "get-ms-support");
const REL = N("Managing relapses", "managing-ms/treating-ms/managing-relapses");
const RELM = N("Managing MS relapses (Momentum)", "news-and-magazine/momentum-magazine/living-well/managing-ms-relapses");
const RELR = N("Recognizing a relapse", "news-and-magazine/momentum-magazine/living-well/recognizing-a-relapse");
const RELA = N("After an MS relapse", "news-and-magazine/momentum-magazine/living-well/after-an-ms-relapse");
const HEAT = N("Acing temperature control", "news-and-magazine/momentum-magazine/living-well/acing-temperature-control");
const TRAV = N("Travel and MS", "es/managing-ms/living-with-ms/diet-exercise-and-healthy-behaviors/travel");
const FAT = N("Fatigue", "understanding-ms/what-is-ms/ms-symptoms/fatigue");
const FAT4 = N("MS fatigue and the four P's", "news-and-magazine/momentum-magazine/living-well/ms-fatigue");
const FATP = N("Fatigue management (for professionals)", "for-professionals/for-healthcare-professionals/managing-and-treating-ms/symptom-management/fatigue-management");
const PAIN = N("Pain and itching", "understanding-ms/what-is-ms/ms-symptoms/pain-itching");
const PAINM = N("Pain, pain, go away", "news-and-magazine/momentum-magazine/living-well/pain-pain-go-away");
const PAINB = ["National MS Society: Pain, the basic facts (PDF)", "https://nms2cdn.azureedge.net/cmssite/nationalmssociety/media/msnationalfiles/brochures/brochure-pain-the-basic-facts.pdf"];
const HUG = N("MS hug (dysesthesia)", "understanding-ms/what-is-ms/ms-symptoms/ms-hug-dysesthesia");
const HUGER = N("A strange sensation: the MS hug in the ER", "news-and-magazine/momentum-magazine/living-well/strange-sensation");
const SPAS = N("Spasticity", "understanding-ms/what-is-ms/ms-symptoms/spasticity");
const SPASM = N("Mind over muscle: spasticity tips", "news-and-magazine/momentum-magazine/living-well/mind-over-muscle");
const BLAD = N("Bladder problems", "understanding-ms/what-is-ms/ms-symptoms/bladder-problems");
const BLADM = N("Control your bladder, control your life", "news-and-magazine/momentum-magazine/living-well/control-your-bladder");
const BOW = N("Bowel problems", "understanding-ms/what-is-ms/ms-symptoms/bowel-problems");
const COG = N("Cognitive changes", "understanding-ms/what-is-ms/ms-symptoms/cognitive-changes");
const COGH = N("Cognitive health", "managing-ms/living-with-ms/cognitive-health");
const COGM = N("Lost in thought: when cognition changes", "news-and-magazine/momentum-magazine/the-ms-experience/lost-in-thought-when-cognition-changes");
const DEP = N("Depression", "understanding-ms/what-is-ms/ms-symptoms/depression");
const EMO = N("Emotional changes", "understanding-ms/what-is-ms/ms-symptoms/emotional-changes");
const EWB = N("Emotional well-being", "managing-ms/living-with-ms/emotional-well-being");
const MOOD = N("The shifting tides of moods in MS", "news-and-magazine/momentum-magazine/the-ms-experience/the-shifting-tides-of-moods-in-ms");
const DEPB = ["National MS Society: Depression and MS (PDF)", "https://nms2cdn.azureedge.net/cmssite/nationalmssociety/media/msnationalfiles/brochures/brochure-depression.pdf"];
const VIS = N("Vision problems", "understanding-ms/what-is-ms/ms-symptoms/vision-problems");
const WALK = N("Walking (gait) difficulties", "understanding-ms/what-is-ms/ms-symptoms/walking-gait-difficulties");
const DIZ = N("Vertigo and dizziness", "understanding-ms/what-is-ms/ms-symptoms/vertigo-dizziness");
const MOB = N("Mobility and accessibility", "managing-ms/living-with-ms/mobility-and-accessibility");
const EX = N("Exercise", "managing-ms/living-with-ms/diet-exercise-and-healthy-behaviors/exercise");
const REHAB = N("Rehabilitation", "managing-ms/treating-ms/rehabilitation");
const DMT = N("Disease-modifying therapies", "managing-ms/treating-ms/disease-modifying-therapies");
const TXM = N("Treatments and medications", "managing-ms/treating-ms/treatments-and-medications");
const VISIT = N("Healthcare provider visits", "managing-ms/treating-ms/comprehensive-care/healthcare-provider-visits");
const CC = N("Comprehensive care", "managing-ms/treating-ms/comprehensive-care");
const SSDI = N("SSDI and MS: what you need to know", "news-and-magazine/momentum-magazine/living-well/ssdi-what-you-need-to-know");
const SSDG = ["National MS Society: Applying for Social Security disability (guidebook, PDF)", "https://nms2cdn.azureedge.net/cmssite/nationalmssociety/media/msnationalfiles/brochures/guidebook-social-security-disability-for-people-with-ms.pdf"];
const JOB = N("Career options and workplace rights", "resources/financial-planning/employment-with-ms/career-options");
const DIET = N("Diet and nutrition", "managing-ms/living-with-ms/diet-exercise-and-healthy-behaviors/diet-nutrition");
const HB = N("Diet, exercise, and healthy behaviors", "managing-ms/living-with-ms/diet-exercise-and-healthy-behaviors");
const SLP = N("Sleep", "managing-ms/living-with-ms/diet-exercise-and-healthy-behaviors/sleep");
const CARE = N("Caring for someone with MS", "managing-ms/for-carepartners/caring-for-someone-with-ms");
const OVER = N("MS over time", "managing-ms/living-with-ms/ms-over-time");
const DISA = N("Emergencies and disasters", "article/emergencies-and-disasters");
const INTEG = N("Integrative medicine", "managing-ms/treating-ms/integrative-medicine");
const MSIF = ["MS International Federation: What is MS?", "https://www.msif.org/about-ms/what-is-ms/"];
const MSIFL = ["MS International Federation: Living with MS", "https://www.msif.org/living-with-ms/"];
const ATLAS = ["MS International Federation: Atlas of MS 2026, 3.1 million people with MS worldwide (PDF)", "https://www.msif.org/wp-content/uploads/2026/09/Atlas-Epidemiology-report-text-core-data-2026-FINAL.pdf"];
const WHO = ["World Health Organization: Multiple sclerosis fact sheet", "https://www.who.int/news-room/fact-sheets/detail/multiple-sclerosis"];
const NINDS = ["NIH NINDS: Multiple sclerosis", "https://www.ninds.nih.gov/health-information/disorders/multiple-sclerosis"];
const NHS = ["NHS: Multiple sclerosis", "https://www.nhs.uk/conditions/multiple-sclerosis/"];
const NHSS = ["NHS: MS symptoms", "https://www.nhs.uk/conditions/multiple-sclerosis/symptoms/"];
const NHST = ["NHS: MS treatment", "https://www.nhs.uk/conditions/multiple-sclerosis/treatment/"];
const NHSL = ["NHS: Living with MS", "https://www.nhs.uk/conditions/multiple-sclerosis/living-with/"];
const NICE = ["NICE guideline NG220: Multiple sclerosis in adults", "https://www.nice.org.uk/guidance/ng220"];
const TP = ["MS Trust: Pain", "https://mstrust.org.uk/a-z/pain"];
const TF = ["MS Trust: Fatigue", "https://mstrust.org.uk/a-z/fatigue"];
const TH = ["MS Trust: Heat sensitivity", "https://mstrust.org.uk/a-z/heat-sensitivity"];
const TS = ["MS Trust: Spasticity", "https://mstrust.org.uk/a-z/spasticity"];
const TB = ["MS Trust: Bladder problems", "https://mstrust.org.uk/a-z/bladder-problems"];
const TBW = ["MS Trust: Bowel problems", "https://mstrust.org.uk/a-z/bowel-problems"];
const TD = ["MS Trust: Depression", "https://mstrust.org.uk/a-z/depression"];
const TON = ["MS Trust: Optic neuritis", "https://mstrust.org.uk/a-z/optic-neuritis"];
const TVD = ["MS Trust: Vitamin D", "https://mstrust.org.uk/a-z/vitamin-d"];
const TSM = ["MS Trust: Smoking", "https://mstrust.org.uk/a-z/smoking"];
const UP = ["MS Society UK: Pain and MS", "https://www.mssociety.org.uk/about-ms/signs-and-symptoms/pain"];
const UF = ["MS Society UK: Fatigue", "https://www.mssociety.org.uk/about-ms/signs-and-symptoms/fatigue"];
const UMT = ["MS Society UK: Memory and thinking", "https://www.mssociety.org.uk/about-ms/signs-and-symptoms/memory-and-thinking"];
const USS = ["MS Society UK: Spasms and stiffness", "https://www.mssociety.org.uk/about-ms/signs-and-symptoms/spasms-and-stiffness"];
const UMH = ["MS Society UK: Mental health", "https://www.mssociety.org.uk/about-ms/signs-and-symptoms/mental-health"];
const UBL = ["MS Society UK: Bladder", "https://www.mssociety.org.uk/about-ms/signs-and-symptoms/bladder"];
const UBW = ["MS Society UK: Bowel", "https://www.mssociety.org.uk/about-ms/signs-and-symptoms/bowel"];
const UEY = ["MS Society UK: Eyes and sight", "https://www.mssociety.org.uk/about-ms/signs-and-symptoms/eyes-and-sight"];
const UBD = ["MS Society UK: Balance and dizziness", "https://www.mssociety.org.uk/about-ms/signs-and-symptoms/balance-and-dizziness"];
const UDMT = ["MS Society UK: Disease-modifying therapies", "https://www.mssociety.org.uk/about-ms/treatments-and-therapies/disease-modifying-therapies"];
const VAP = ["VA MS Centers of Excellence: Pain and MS", "https://www.va.gov/MS/LEARN_ABOUT_MULTIPLE_SCLEROSIS/Pain_and_Multiple_Sclerosis.asp"];
const VAS = ["VA MS Centers of Excellence: Managing spasticity", "https://www.va.gov/MS/LEARN_ABOUT_MULTIPLE_SCLEROSIS/Managing_Spasticity_in_Multiple_Sclerosis.asp"];
const VAB = ["VA MS Centers of Excellence: Bladder problems and MS", "https://www.va.gov/MS/LEARN_ABOUT_MULTIPLE_SCLEROSIS/Bladder_Problems_and_Multiple_Sclerosis.asp"];
const CCP = ["Cleveland Clinic Mellen Center: Pain in MS", "https://my.clevelandclinic.org/departments/neurological/depts/multiple-sclerosis/ms-approaches/pain-in-ms"];
const ADA = ["ADA.gov: Introduction to the Americans with Disabilities Act", "https://www.ada.gov/topics/intro-to-ada/"];
const JAN = ["Job Accommodation Network (free, confidential)", "https://askjan.org/"];
const L988 = ["988 Suicide and Crisis Lifeline", "https://988lifeline.org/"];
const FOD = ["Monash University: Low-FODMAP diet research", "https://www.monashfodmap.com/"];
const NOTE = "Not medical advice. Your neurologist knows your MS; this is the cheat sheet you bring to them.";
const M = (o) => ({ head: ["tired", "pain", "overwhelmed"], loc: ["home", "bed"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "ms", "multiple sclerosis", "living with ms", "chronic illness", "neurologist"])] });
window.GUIDES = window.GUIDES || [];
window.GUIDES.push(
{
  id: "msstart", grp: "ms", title: "New to MS: The First 90 Days", short: "What it is, the types, and what to do first", mins: 4, e: 1,
  voice: "Nobody hands you a manual at diagnosis. This is the short one. You don't have to learn it all this week.",
  callouts: ["Immune system hits nerve coating.", "Types: CIS, relapsing, progressive.", "Start treatment early.", "Build your team."],
  steps: [
    "What it is. In MS, your immune system attacks myelin, the coating on nerves in your brain, spinal cord, and optic nerves. Signals slow down or misfire. Where the damage is decides the symptom.",
    "You're not rare. About 1 million people in the U.S. and 3.1 million worldwide have it. It isn't contagious, it isn't your fault, and most people with MS live a long life.",
    "The types. CIS is a first episode. Relapsing-remitting (most common) means flare-ups, then partial or full recovery. Secondary progressive can follow years later. Primary progressive worsens slowly from the start. \"Active\" or \"not active\" tells you if there are new relapses or MRI spots.",
    "Treatment early matters. Disease-modifying therapies cut relapses and new MRI lesions. They don't fix symptoms you already have, so symptoms get treated separately.",
    "Build a team. Neurologist (an MS specialist if you can), primary doctor, and when needed: physical therapy, occupational therapy, urology, mental health, and a pharmacist you trust.",
    "First month: get copies of your MRI reports, start a simple symptom log, and write down your meds and doses. Keep it in one folder or one phone note.",
    "Call the MS Navigator at 1-800-344-4867. Free. They help with insurance, finding doctors, local programs, and just talking it through.",
    "Grief and fear are normal. Give yourself a few weeks before big life decisions. " + NOTE
  ],
  shortcut: "MS is common and treatable. Start a treatment, keep a symptom log, call 1-800-344-4867.",
  avoid: ["Don't trust random cure claims online.", "Don't skip treatment because you feel fine right now.", "Don't read every forum horror story in week one."],
  sources: [WHAT, TYPES, NEWDX, DXU, NAV, MSIF, ATLAS, NINDS, WHO],
  m: M({ head: ["anxious", "overwhelmed", "scattered"], kw: ["new diagnosis", "just diagnosed", "what is ms", "types of ms", "rrms", "relapsing remitting", "progressive", "cis", "first steps"] })
},
{
  id: "msrelapse", grp: "ms", title: "Relapse or Pseudo-Relapse? The 24-Hour Check", short: "New symptom? Sort it out before you panic", mins: 3, e: 1,
  voice: "A bad day isn't automatically a relapse. Infection and heat fake it all the time. Check first, then call.",
  callouts: ["New or worse, over 24 hours?", "Fever? Infection? Heat?", "Cool down, rest, recheck.", "Still there? Call neuro."],
  steps: [
    "A true relapse: a new symptom or an old one getting clearly worse, lasting more than 24 hours, at least 30 days after your last relapse, with no fever or infection behind it.",
    "A pseudo-relapse looks the same but is caused by something else: heat, fever, a UTI, a cold, stress, bad sleep, or overdoing it. It fades when the trigger is fixed, usually within a day.",
    "Check yourself. Take your temperature. Burning or urgency when you pee? Cough or sore throat? Hot day or a hot shower? Big stress? Write the answers down.",
    "Fix what you can. Cool down, drink water, rest. If you suspect a UTI, call your primary doctor for a urine test. Infections are the most common fake-out.",
    "Still there after 24 hours, or getting worse? Call your neurologist's office. Say: \"New symptom, started [day], lasting [hours], no fever.\"",
    "Treatment. Not every relapse needs it. Mild sensory ones often get watched. For relapses that affect function, the usual is high-dose steroids (methylprednisolone) for 3 to 5 days. They speed recovery; they don't change the long run.",
    "Steroids can cause sleep trouble, mood swings, high blood sugar, and stomach upset. Ask about taking them in the morning and with food.",
    "Recovery takes weeks to months. Rehab (PT or OT) helps you get function back."
  ],
  shortcut: "Check for fever, infection, and heat. Fix those. Still new or worse after 24 hours? Call your neurologist.",
  avoid: ["Sudden and one-sided, with face droop, slurred speech, arm weakness, or vision loss? That's not an MS sorting job. Call 911.", "Don't wait a week on a symptom that's affecting walking or vision.", "Don't assume every bad day means your MS is getting worse.", "Don't skip the urine test if you have bladder symptoms."],
  sources: [REL, RELM, RELR, RELA, TRAV, NHSS, NICE],
  m: M({ head: ["anxious", "tired", "pain"], kw: ["relapse", "flare", "flare up", "exacerbation", "attack", "pseudo relapse", "pseudorelapse", "steroids", "new symptom", "uti", "is this a relapse"] })
},
{
  id: "msheat", grp: "ms", title: "Heat and MS: Surviving Summer", short: "Pre-cool, plan around noon, and why it's temporary", mins: 3, e: 1,
  voice: "Heat doesn't damage anything. It just makes old symptoms act up for a while. Annoying, not permanent. Summer will try anyway.",
  callouts: ["Pre-cool before you go.", "Out early, home by 10.", "Cool vest and ice water.", "Symptoms fade as you cool."],
  steps: [
    "Most people with MS are heat-sensitive. Even a small rise in body temperature, half a degree, can slow damaged nerves. Old symptoms flare: blurry vision, weakness, fatigue, numbness.",
    "The good news: it isn't a relapse and it doesn't cause new damage. Cool down and it usually fades.",
    "Pre-cool. Drink ice water, take a cool shower, or sit in front of the AC for 20 minutes before you head out or exercise.",
    "Plan the day. Do outdoor stuff before 10 am or after sunset. Humidity counts too, so check the heat index, not just the temperature.",
    "Gear: a cooling vest, neck wrap, wet bandana, spray bottle, and a cooler with ice water in the car. Cooling gear may be tax deductible with a doctor's note.",
    "Exercise cool. Pools under about 85°F, indoor AC, a fan pointed at you. Hot tubs and saunas are a hard no.",
    "Fever is heat too. Treat fevers early and tell your doctor.",
    "Overheated right now? Get to shade or AC, cool your neck, wrists, and armpits, sip cold water, and lie down. Confusion, fainting, or no sweating with hot skin is heat stroke: call 911."
  ],
  shortcut: "Pre-cool, get outside before 10 am, carry ice water. Symptoms fade once you cool off.",
  avoid: ["Don't do yard work at 2 pm in July.", "Don't sit in a hot car before driving. Run the AC first.", "Don't use hot tubs or saunas."],
  sources: [HEAT, TRAV, TH, NHSL],
  m: M({ head: ["tired", "pain", "fine"], loc: ["home", "out", "car"], kw: ["heat", "hot", "summer", "uhthoff", "cooling vest", "overheated", "temperature", "humidity", "heat sensitive"] })
},
{
  id: "msfatigue", grp: "ms", title: "MS Fatigue: Plan, Position, Prioritize, Pace", short: "The kind sleep doesn't fix, and what does help", mins: 3, e: 1,
  voice: "This isn't regular tired. It's a dead battery with nothing plugged in. Rationing energy is a skill, not giving up.",
  callouts: ["Plan the hard stuff early.", "Sit down to save energy.", "Drop what doesn't matter.", "Rest before you crash."],
  steps: [
    "MS fatigue hits most people with MS. It can come on suddenly, gets worse with heat and as the day goes on, and isn't fixed by a good night's sleep.",
    "Rule out the fakes. Ask your doctor about poor sleep, depression, anemia, thyroid, infections, and med side effects (some pain and spasm meds cause drowsiness).",
    "Plan. Put the hard task at your best time of day, usually the morning. Spread big jobs across the week.",
    "Position. Sit to cook, shave, or fold laundry. Sitting saves about a quarter of your energy. Keep stuff you use daily between waist and shoulder height.",
    "Prioritize. Make a short list: must, nice, skip. Hand off or drop the skip list. Good enough is good enough.",
    "Pace. Work, then rest before you're wiped. A 15-minute lie-down at noon beats a 3-hour crash at 5.",
    "Move a little. Regular gentle exercise reduces fatigue over time, even if it feels backwards. Start with a few minutes.",
    "Ask about an occupational therapist (energy conservation is their thing) and talk to your neurologist about medications. Cool your environment. " + NOTE
  ],
  shortcut: "Do the hard thing early, sit down for tasks, drop one thing, rest before you crash.",
  avoid: ["Don't push through until you collapse. You pay for it for days.", "Don't feel guilty for resting. It's part of the treatment.", "Don't let anyone call it laziness."],
  sources: [FAT, FAT4, FATP, TF, UF, NICE],
  m: M({ head: ["tired", "overwhelmed", "cantstart"], kw: ["fatigue", "exhausted", "tired", "energy", "crash", "pacing", "spoons", "4 ps", "four ps", "lassitude", "energy conservation"] })
},
{
  id: "mspain", grp: "ms", title: "MS Pain: Know Which Kind You Have", short: "Nerve pain, MS hug, face pain, and sore muscles", mins: 4, e: 1,
  voice: "MS pain comes in flavors, and each one needs a different fix. Naming it is half the work. The other half is your doctor.",
  callouts: ["Nerve: burning, pins, shocks.", "Hug: band around the chest.", "Face: sudden stabbing pain.", "Muscle: from posture and gait."],
  steps: [
    "Pain is common in MS. Name the type and your doctor can pick the right treatment. Regular painkillers often don't touch nerve pain. Numb, muffled, tingling, touch-sensitive skin, or restless legs? Health, Nerve and skin check sorts those out.",
    "Nerve pain (neuropathic). Burning, pins and needles, electric, or cold feelings, often in the legs or feet. Usual meds: gabapentin, pregabalin, duloxetine, amitriptyline. Cooling or warmth can help.",
    "MS hug. A squeezing band around the chest or belly, from tight muscles between the ribs. Pressure from a snug shirt or wrap, slow breathing, and warmth can help. Chest pain could be your heart, so check that first.",
    "Lhermitte's sign. A quick electric shock down the spine when you bend your neck forward. Usually brief. New or returning? Tell your neurologist; it can signal a relapse.",
    "Trigeminal neuralgia. Sudden stabbing face pain, set off by chewing, brushing teeth, or wind. It can feel like a toothache. Usual meds: carbamazepine or oxcarbazepine. See your neurologist, not just the dentist.",
    "Muscle and joint pain. From spasticity, weakness, limping, or using a cane. Back, hips, and knees get it most. Physical therapy, posture fixes, the right cane height, stretching, and anti-inflammatories.",
    "Pain feeds on poor sleep, low mood, and stress, and they feed on pain. Treating one helps the others.",
    "Keep a pain log: where, what it feels like, 0 to 10, what helps. Bring it to your appointment. " + NOTE
  ],
  shortcut: "Burning or shocks? Nerve pain. Chest band? MS hug, but rule out the heart. Face stabbing? Trigeminal. Sore back? Muscles.",
  avoid: ["Don't assume chest pain is the MS hug. Get it checked.", "Don't stop nerve pain meds suddenly. Taper with your doctor.", "Don't accept \"just live with it\" without trying options."],
  sources: [PAIN, PAINM, PAINB, HUG, HUGER, TP, UP, VAP, CCP],
  m: M({ head: ["pain", "anxious", "tired"], kw: ["pain", "nerve pain", "neuropathic", "burning", "ms hug", "hug", "chest squeeze", "lhermitte", "trigeminal", "face pain", "back pain", "electric shock", "dysesthesia", "pregabalin", "gabapentin", "allodynia", "numb", "numbness", "tingling", "pins and needles", "restless legs", "rls", "hypoesthesia", "paresthesia"] })
},
{
  id: "mspainflare", grp: "ms", title: "Bad Pain Day: The Today Plan", short: "What to do in the next hour", mins: 2, e: 1,
  voice: "It's bad right now. Skip the theory. Small moves, in order, and you get to stop when it's enough.",
  callouts: ["Phone close. Red flags? 911.", "Meds as prescribed.", "Cold pack or warmth.", "One task on today's list."],
  steps: [
    "Red flags first. Chest pain or pressure, trouble breathing, sudden vision loss, new weakness on one side, the worst headache of your life, or fever with a stiff neck: call 911.",
    "Take what's prescribed, at the right time. Write down what and when, so you don't double-dose with fog.",
    "Pick heat or cold. Nerve pain often likes cool. Muscle pain often likes warm. Try one for 15 minutes. If you're heat-sensitive, go easy on heat.",
    "Change position. Lie on your side with a pillow between your knees, or on your back with knees propped. Small, slow stretches if muscles are tight.",
    "Breathe slow. In for 4, out for 6, for 2 minutes. It turns down the alarm system that makes pain louder.",
    "Shrink the day. One must-do. Everything else moves to tomorrow. Tell one person \"bad pain day\" so you don't have to explain.",
    "Distract on purpose. A show, a game, an audiobook. Distraction is a real pain tool.",
    "Worse than usual, or new? Call your neurologist or primary doctor today."
  ],
  shortcut: "Red flags? 911. Otherwise: meds on time, heat or cold, lie down, slow breaths, one task only.",
  avoid: ["Don't take extra doses to catch up.", "Don't mix pain meds with alcohol.", "Don't spend the day fighting it. Ride it out."],
  sources: [PAINM, PAINB, TP, UP, VAP],
  m: M({ head: ["pain", "overwhelmed", "tired"], loc: ["home", "bed"], kw: ["pain flare", "bad pain day", "hurts", "pain now", "flare", "chronic pain", "pain plan", "cant cope"] })
},
{
  id: "msspasm", grp: "ms", title: "Spasticity: Stiff, Tight, Jumping Muscles", short: "Stretch, find triggers, and ask about meds", mins: 3, e: 2,
  voice: "Legs that lock up or kick on their own. Common, fixable-ish, and stretching is the main tool, not a fancy gadget.",
  callouts: ["Hold each stretch 30-60 seconds.", "Slow and gentle, never bounce.", "Cool room, water nearby.", "A PT sets the plan."],
  steps: [
    "Spasticity is stiffness or spasms from muscles getting too many signals. Most people with MS get some. Legs are the usual spot.",
    "Stretch daily. Slow, gentle, held 30 to 60 seconds each. Morning and evening. Calves, hamstrings, thighs, hips. Never bounce.",
    "Find triggers. Full bladder, constipation, infection, tight clothes, heat, cold, bad posture, and pain all set off spasms. Fix the trigger first.",
    "Move a little every day. Walking, water exercise, a stationary bike. Movement keeps joints from freezing.",
    "Meds. Common ones: baclofen, tizanidine, sometimes gabapentin. They can cause drowsiness or weakness, so start low and adjust with your doctor.",
    "Other options for stubborn spots: injections into the tight muscle, or a baclofen pump. Ask your neurologist.",
    "Some stiffness helps you stand. Too much treatment can make legs weak. That's why a PT should be part of the plan.",
    "Night spasms ruining sleep? Tell your doctor. Timing a dose at bedtime can help."
  ],
  shortcut: "Stretch slow, hold 30 seconds, twice a day. Fix bladder, bowel, and heat triggers. Ask about meds and PT.",
  avoid: ["Don't force a stretch that hurts.", "Don't stop baclofen suddenly. That can be dangerous.", "Don't ignore new spasticity. It can mean infection."],
  sources: [SPAS, SPASM, TS, USS, VAS, REHAB],
  m: M({ head: ["pain", "tired", "sleep"], kw: ["spasticity", "spasms", "stiff", "stiffness", "tight muscles", "cramps", "leg jumps", "clonus", "baclofen", "tizanidine", "stretching"] })
},
{
  id: "msbladder", grp: "ms", title: "Bladder and Bowel: The Stuff Nobody Asks About", short: "Urgency, leaks, UTIs, and constipation", mins: 3, e: 1,
  voice: "Everybody with MS has a bathroom story. Doctors have heard all of them, so don't skip this one out of embarrassment.",
  callouts: ["Keep drinking water.", "Cut caffeine and soda.", "UTI signs? Urine test.", "Carry a small kit."],
  steps: [
    "Bladder problems happen to most people with MS. Common ones: rushing, going often, getting up at night, leaks, or not emptying all the way.",
    "Don't cut back on water. Concentrated pee irritates the bladder more. Aim for steady sips; cut back only in the 2 hours before bed.",
    "Cut irritants: caffeine, alcohol, soda, artificial sweeteners. Try one change at a time.",
    "UTI signs: burning, cloudy or smelly pee, more urgency, fever, or MS symptoms suddenly getting worse. Get a urine test quickly. UTIs can trigger pseudo-relapses.",
    "Treatments: timed bathroom trips, pelvic floor therapy, bladder meds, and for some, self-catheterizing. It sounds worse than it is and it gives a lot of people their life back. Ask for a urology referral.",
    "Bowel: constipation is the most common. Fiber, fluid, daily movement, and a set time after a meal. Low-FODMAP and IBS? Pick fiber sources from your safe list and talk to your doctor before adding fiber supplements.",
    "Accidents happen. Keep a small kit: wipes, pads, a change of underwear, a plastic bag.",
    "Find restrooms ahead of time when you go out. Many apps list public restrooms."
  ],
  shortcut: "Keep drinking water, cut caffeine, watch for UTI signs, and say it out loud to your doctor.",
  avoid: ["Don't drink less to avoid bathroom trips.", "Don't ignore UTI signs; they can fake a relapse.", "Don't stay quiet. Treatments work."],
  sources: [BLAD, BLADM, BOW, TB, TBW, UBL, UBW, VAB, FOD],
  m: M({ head: ["anxious", "fine", "tired"], loc: ["home", "out", "work"], kw: ["bladder", "pee", "urgency", "incontinence", "leaks", "uti", "bowel", "constipation", "bathroom", "catheter", "nocturia"] })
},
{
  id: "mscog", grp: "ms", title: "Cog Fog: When Your Brain Buffers", short: "Memory, focus, and finding words", mins: 3, e: 1,
  voice: "You're not getting dumber. The connection got slower. Workarounds aren't cheating; they're the job.",
  callouts: ["Write it down, every time.", "One thing at a time.", "Same place for keys.", "Alarms for everything."],
  steps: [
    "About half of people with MS have some change in thinking: slower processing, word-finding, memory, focus, or multitasking. Intelligence usually stays intact.",
    "It gets worse with fatigue, heat, poor sleep, depression, pain, and some meds. Fix those and fog often lifts.",
    "Offload your memory. One notebook or one notes app. Calendar alerts for everything. A pill organizer with alarms.",
    "One task at a time. Close the extra tabs, literally and in your head. Hard thinking goes at your best time of day.",
    "Home base. Keys, wallet, phone, and cane always go in the same spot. A bowl by the door works.",
    "In conversations: \"Give me a second\" is fine. Ask people to send things in writing.",
    "Ask your neurologist for a cognitive screening. A neuropsychologist can test you and a speech or occupational therapist can train specific skills.",
    "Exercise and staying socially and mentally active help protect thinking. Puzzles are fine; real-world activities you enjoy count more."
  ],
  shortcut: "Write everything down, one task at a time, same spot for keys. Ask for a cognitive screening.",
  avoid: ["Don't rely on remembering it later.", "Don't multitask when you're tired.", "Don't hide it from your neurologist."],
  sources: [COG, COGH, COGM, UMT, NHSS],
  m: M({ head: ["scattered", "overwhelmed", "cantstart"], kw: ["cog fog", "brain fog", "memory", "forgetful", "focus", "cognition", "thinking", "word finding", "concentration", "processing"] })
},
{
  id: "msmood", grp: "ms", title: "Mood and MS: Depression, Anxiety, and Grief", short: "Common, part of the illness, and treatable", mins: 3, e: 1,
  voice: "MS can hit the mood wiring directly, on top of everything else. Getting help for it counts as treating your MS.",
  callouts: ["Common, not weakness.", "Tell your doctor.", "Talk therapy works.", "Crisis? Call 988."],
  steps: [
    "About half of people with MS have major depression at some point, far more than the general population. It can be a reaction to MS, a symptom of it, or both.",
    "Signs: low mood or no interest in things for 2 weeks or more, sleep and appetite changes, hopelessness, guilt, irritability. Fatigue overlaps, so tell your doctor everything.",
    "Anxiety is common too, especially around relapses, scans, and appointments.",
    "Grief is normal. You lost a version of your plans. It comes in waves, often after a relapse or a new aid like a cane.",
    "Treatment works: talk therapy (cognitive behavioral therapy has good evidence in MS), antidepressants, exercise, and support groups. Steroids and some meds can affect mood, so ask.",
    "Sudden laughing or crying that doesn't match how you feel can be a separate MS symptom called pseudobulbar affect. It's treatable. Mention it.",
    "Stay connected. One person, one text a day. The MS Navigator (1-800-344-4867) can connect you to counseling and peer support.",
    "Thoughts of suicide or self-harm: call or text 988 now. If you're in immediate danger, call 911."
  ],
  shortcut: "Down 2 weeks or more? Tell your doctor. Therapy and meds work. Crisis: call or text 988.",
  avoid: ["Don't blame yourself for depression. It can be the disease.", "Don't wait until it's unbearable.", "Don't stop antidepressants suddenly."],
  sources: [DEP, EMO, EWB, MOOD, DEPB, TD, UMH, L988],
  m: M({ head: ["anxious", "lonely", "overwhelmed"], kw: ["depression", "depressed", "anxiety", "mood", "grief", "sad", "hopeless", "crying", "pseudobulbar", "988", "mental health", "therapy"] })
},
{
  id: "msvision", grp: "ms", title: "Vision and MS: Optic Neuritis and Double Vision", short: "Blur, eye pain, and when it's urgent", mins: 3, e: 1,
  voice: "Eyes are often the first place MS shows up. Most vision changes improve, but some need same-day help.",
  callouts: ["Blur or pain in one eye? Call today.", "Double vision? Patch one eye.", "Regular eye exams.", "Big fonts, high contrast."],
  steps: [
    "Optic neuritis is inflammation of the nerve behind the eye. Signs: blurry or dim vision in one eye, faded colors, pain when you move the eye. It's often the first MS symptom.",
    "Most people recover much of their vision over weeks to months. Steroids can speed recovery.",
    "Double vision happens when eye muscles don't line up. Covering one eye with a patch or tape on one lens helps short term. It often settles.",
    "Jumpy or shaky vision (nystagmus) can make the world look like it's moving. Tell your neurologist; there are treatments.",
    "Heat or fatigue can blur vision temporarily. Cool down and rest; it should clear.",
    "Sudden vision loss, or vision change with a severe headache, weakness, or slurred speech: go to the ER or call 911. Could be a stroke, not MS.",
    "New eye pain or blur lasting more than 24 hours: call your neurologist the same day.",
    "Get regular eye exams. Bigger fonts, high-contrast settings, and good lighting help day to day."
  ],
  shortcut: "Eye pain plus blur? Call your neurologist today. Sudden loss or stroke signs? 911.",
  avoid: ["Don't drive with double vision.", "Don't wait a week on new eye pain.", "Don't assume every vision change is MS."],
  sources: [VIS, TON, UEY, NHSS],
  m: M({ head: ["anxious", "scattered", "fine"], kw: ["vision", "eye", "eyes", "optic neuritis", "blurry", "double vision", "diplopia", "eye pain", "nystagmus", "blind"] })
},
{
  id: "msmove", grp: "ms", title: "Walking, Balance, and Falls", short: "Move safely, exercise smart, use the right gear", mins: 4, e: 2,
  voice: "A cane isn't defeat. It's a tool that buys you more miles. Use the gear, keep moving, and stay upright.",
  callouts: ["Light the path, clear the floor.", "Cane at wrist height.", "Exercise most days, pools too.", "Fall? Chair, kneel, push up."],
  steps: [
    "Walking and balance problems are common in MS: weakness, foot drop, numb feet, dizziness, spasticity, and fatigue all play a part.",
    "Get a PT evaluation. They fit the right aid (cane, trekking poles, brace for foot drop, walker) and give you exercises that work.",
    "Cane height: arms hanging, the top should hit your wrist crease. Hold it in the hand opposite the weaker leg.",
    "Clear the house. Remove loose rugs, add night lights, grab bars in the bathroom, a shower chair, and rails on both sides of stairs.",
    "Exercise. Aim for about 150 minutes a week of moderate activity, plus strength and balance work. Start small: 5 minutes counts. Water exercise is gentle and cool.",
    "Overdid it? Fatigue lasting more than an hour after rest means scale back next time. Rest between sets.",
    "If you fall: stay still, check for injury, roll to your side, crawl to a sturdy chair, kneel, then push up. Can't get up or hit your head? Call for help. A phone or watch with fall detection helps.",
    "Ask about dalfampridine, a medication that can improve walking speed for some people. Not for everyone."
  ],
  shortcut: "PT eval, right cane height, clear the floors, move most days, and practice getting up from the floor.",
  avoid: ["Don't skip the cane on tired days. That's when you fall.", "Don't rush. Most falls happen when hurrying.", "Don't hide falls from your doctor."],
  sources: [WALK, DIZ, MOB, EX, REHAB, UBD, NHSL],
  m: M({ head: ["tired", "pain", "fine"], loc: ["home", "out"], kw: ["walking", "balance", "falls", "fall", "cane", "walker", "foot drop", "exercise", "physical therapy", "dizziness", "gait", "mobility"] })
},
{
  id: "msdmt", grp: "ms", title: "MS Treatments: Your Options in Plain English", short: "What disease-modifying therapies do, and what to ask", mins: 4, e: 1,
  voice: "There are more than 20 approved treatments. The best one is the one that works for you and that you'll actually take.",
  callouts: ["Injections at home.", "Pills.", "Infusions at a center.", "Labs and monitoring."],
  steps: [
    "Disease-modifying therapies (DMTs) reduce relapses, new MRI lesions, and slow disability. They don't cure MS or fix existing symptoms.",
    "Injections: interferon beta, glatiramer acetate, ofatumumab.",
    "Pills: teriflunomide, dimethyl fumarate and related fumarates, fingolimod, siponimod, ozanimod, ponesimod, cladribine.",
    "Infusions: natalizumab, ocrelizumab, ublituximab, alemtuzumab. Ocrelizumab is also approved for primary progressive MS.",
    "Ask: How well does it work? What are the common and serious side effects? What monitoring do I need? How does it fit my other conditions and plans (pregnancy, infections)? Can I afford it?",
    "Monitoring. Most DMTs need blood work. Some need special checks: natalizumab, for example, needs JC virus testing because of a rare brain infection risk (PML).",
    "Don't stop on your own. Stopping some DMTs suddenly can cause a rebound. Talk to your neurologist first, even if you feel great.",
    "Cost help: most drug makers have copay programs, and the MS Navigator can help with appeals and assistance. " + NOTE
  ],
  shortcut: "DMTs slow MS. Shots, pills, or infusions. Ask about effect, side effects, monitoring, and cost. Never stop on your own.",
  avoid: ["Don't stop a DMT without talking to your neurologist.", "Don't skip your labs.", "Don't choose based only on someone else's story."],
  sources: [DMT, TXM, UDMT, NHST, NICE, NAV],
  m: M({ head: ["anxious", "scattered", "fine"], kw: ["dmt", "treatment", "medication", "meds", "infusion", "disease modifying", "natalizumab", "ocrelizumab", "jc virus", "pml", "side effects", "copay"] })
},
{
  id: "msappt", grp: "ms", title: "Neurologist Visit Prep: Make 15 Minutes Count", short: "Symptom log, top 3, and what to bring", mins: 3, e: 1,
  voice: "The appointment is short and your memory will glitch the minute you sit down. Bring the paper. The paper doesn't get fog.",
  callouts: ["Log symptoms weekly.", "Top 3 concerns, written.", "Bring meds and someone.", "Repeat back the plan."],
  steps: [
    "Keep a simple log. Once a week: fatigue, pain (0 to 10), walking, bladder, mood, sleep, thinking. Note any falls, infections, or new symptoms with dates.",
    "Write your top 3. What do you most need fixed? Put the biggest first. Hand the list to the doctor at the start.",
    "Bring: med list with doses (including supplements), recent MRI reports, questions, and someone to take notes if you can.",
    "Be specific. \"I can walk to the mailbox, not around the block\" beats \"walking's worse.\" Function tells the story better than adjectives.",
    "Ask about referrals: PT, OT, urology, mental health, speech, neuropsychology, pain clinic.",
    "Before you leave, say the plan back: \"So I'm starting X, getting Y lab, and coming back in Z months.\" Ask who to call with questions.",
    "Use the patient portal for follow-ups and results. It's often faster than the phone.",
    "Ask for a comprehensive care approach. MS is a team sport."
  ],
  shortcut: "Weekly log, top 3 written down, med list, and repeat the plan back before you leave.",
  avoid: ["Don't rely on memory in the exam room.", "Don't downplay symptoms to seem tough.", "Don't leave without knowing the next step."],
  sources: [VISIT, CC, NAV],
  m: M({ head: ["scattered", "anxious", "overwhelmed"], loc: ["home", "waiting"], kw: ["appointment", "neurologist", "doctor visit", "symptom log", "questions to ask", "prep", "checkup", "mri"] })
},
{
  id: "msmoney", grp: "ms", title: "Work, Money, and Benefits With MS", short: "Your rights at work, SSDI, and where to get help", mins: 4, e: 1,
  voice: "MS is expensive and paperwork is its own symptom. There's help. You just have to know which door to knock on.",
  callouts: ["Accommodations at work.", "Disability forms: start early.", "Keep your medical records.", "Call the Navigator."],
  steps: [
    "Work rights. The ADA protects workers at employers with 15 or more employees. You don't have to disclose MS in an interview. To get accommodations, you share what you need, not necessarily the diagnosis.",
    "Accommodations: flexible hours, remote work, a closer parking spot, a fan or cooler workspace, rest breaks, written instructions. The Job Accommodation Network gives free advice.",
    "Can't work full-time anymore? Social Security Disability (SSDI) is for people who've paid into Social Security and can't work full-time for at least 12 months. SSI is for people with low income and assets.",
    "SSDI tips: get your doctor on board early, keep records showing how symptoms affect work, and document fatigue and thinking problems. Medicare starts 24 months after SSDI begins.",
    "Denied? Appeal. Many claims are approved on appeal. A disability lawyer often works for a percentage of back pay only if you win.",
    "Insurance: learn your plan's prior authorization and appeals process. Ask your DMT maker about copay help.",
    "The MS Navigator (1-800-344-4867) helps with insurance, financial assistance, and employment questions. Free.",
    "Home and community programs: the Eldercare Locator (1-800-677-1116) finds your local Area Agency on Aging or disability resource center."
  ],
  shortcut: "Ask for accommodations at work. Can't work? SSDI, with your doctor's help. Call 1-800-344-4867.",
  avoid: ["Don't quit before checking long-term disability and SSDI rules.", "Don't give up after a first denial.", "Don't overshare medical details at work."],
  sources: [JOB, SSDI, SSDG, ADA, JAN, NAV],
  m: M({ head: ["anxious", "overwhelmed", "scattered"], loc: ["home", "work"], who: ["coworkers", "alone", "family"], kw: ["work", "job", "money", "ssdi", "disability", "social security", "ada", "accommodations", "insurance", "copay", "benefits", "ssi", "medicare"] })
},
{
  id: "msfood", grp: "ms", title: "Food, Vitamin D, and Smoking", short: "No magic MS diet, but some things matter", mins: 3, e: 1,
  voice: "Plenty of people will sell you the MS cure diet. None has been proven. Boring healthy eating wins, and quitting smoking is the big one.",
  callouts: ["Balanced plate, no miracle diet.", "Fruits and vegetables.", "Ask about vitamin D.", "Quit smoking."],
  steps: [
    "No specific diet has been proven to change MS. The basic advice: vegetables, fruits, whole grains, lean protein, healthy fats, and less processed food, sugar, and red meat.",
    "Low-FODMAP for IBS? It's compatible. Build the healthy basics from your safe list, and work with a dietitian so you don't cut too much.",
    "Vitamin D. Low levels are linked to MS risk and activity. Ask your doctor to test it and recommend a dose. More isn't better; too much can hurt.",
    "Smoking is linked to faster progression and more disability. Quitting helps at any stage. Call 1-800-QUIT-NOW for free help.",
    "Weight and heart health. Obesity, high blood pressure, diabetes, and high cholesterol can make MS worse over time. Treat them like MS treatments.",
    "Alcohol: keep it light. It worsens balance, bladder, sleep, and mixes badly with many MS meds.",
    "Supplements: tell your doctor everything you take. Some interact with DMTs or raise infection risk. Be wary of anything sold as an MS cure.",
    "Low energy for cooking? Frozen vegetables, rotisserie chicken, pre-cut fruit, and a seat at the counter."
  ],
  shortcut: "Eat the boring basics, ask about vitamin D, and quit smoking. No miracle diet exists.",
  avoid: ["Don't pay for a cure diet.", "Don't take high-dose vitamin D without testing.", "Don't skip meals on fatigue days. It makes it worse."],
  sources: [DIET, HB, TVD, TSM, INTEG, FOD],
  m: M({ head: ["hungry", "fine", "tired"], loc: ["home"], kw: ["diet", "food", "nutrition", "vitamin d", "smoking", "quit smoking", "supplements", "fodmap", "ibs", "weight", "alcohol", "ms diet"] })
},
{
  id: "mssleep", grp: "ms", title: "Sleep and MS", short: "Night bladder, spasms, pain, and racing brain", mins: 3, e: 1,
  voice: "Bad sleep makes every MS symptom louder. Fix what's waking you up, and the rest of the day gets easier.",
  callouts: ["A fan for cool air.", "Dark room.", "Same wake time daily.", "Ask about sleep apnea."],
  steps: [
    "Sleep problems are common in MS, and they make fatigue, pain, mood, and thinking worse.",
    "Find the cause. Night bathroom trips, spasms, pain, restless legs, depression, sleep apnea, or meds (steroids, some DMTs).",
    "Bladder: cut fluids 2 hours before bed and pee right before lying down. Ask about bladder meds if you're up a lot.",
    "Spasms and pain: stretch before bed, use pillows for position, and ask about timing meds at night.",
    "Keep the room cool, dark, and quiet. A fan helps both heat and noise.",
    "Same wake time every day, even weekends. Morning light helps reset your clock.",
    "Naps: short, early, under about 30 minutes. A long late nap steals the night.",
    "Snoring, gasping, or still exhausted after a full night? Ask for a sleep study. Sleep apnea is common and treatable."
  ],
  shortcut: "Find what's waking you, keep the room cool and dark, same wake time daily, and ask about a sleep study.",
  avoid: ["Don't drink a lot right before bed.", "Don't nap long late in the day.", "Don't use alcohol as a sleep aid."],
  sources: [SLP, FAT, NICE],
  m: M({ head: ["sleep", "tired", "pain"], loc: ["bed", "home"], kw: ["sleep", "insomnia", "cant sleep", "night", "restless legs", "sleep apnea", "nocturia", "nap", "waking up"] })
},
{
  id: "mscare", grp: "ms", title: "For Care Partners and Family", short: "How to help without taking over", mins: 3, e: 1,
  voice: "You love them and you're tired too. Both are true. Helping well means asking, not guessing, and keeping your own tank full.",
  callouts: ["Offer, ask, don't assume.", "Share the load with a list.", "Plan bad days together.", "Take care of you."],
  steps: [
    "Ask what help they want, and when. \"Do you want help with that, or company?\" Taking over can feel worse than struggling.",
    "Learn invisible symptoms. Fatigue, pain, fog, and heat sensitivity don't show, but they're real. \"You looked fine yesterday\" hurts.",
    "Plan for bad days together, on a good day: who to call, meds, food, rides, and a short code word for \"I'm done.\"",
    "Go to appointments when you can. Two sets of ears catch more. Take notes.",
    "Watch for urgent signs: sudden vision loss, can't walk, confusion, trouble swallowing or breathing, chest pain, or talk of suicide. Call 911 or 988.",
    "Share the load. Make a list of jobs others can take: groceries, yard, rides, a meal. People want to help; give them a task.",
    "Take care of you. Sleep, your own friends, breaks. Caregiver burnout is real and doesn't help anyone.",
    "The MS Navigator (1-800-344-4867) supports care partners too, including support groups and respite options."
  ],
  shortcut: "Ask before helping, believe invisible symptoms, share the load, and protect your own energy.",
  avoid: ["Don't do everything for them without asking.", "Don't compare them to other people with MS.", "Don't burn yourself out quietly."],
  sources: [CARE, OVER, NAV, MSIFL, DISA],
  m: M({ head: ["overwhelmed", "lonely", "fine"], who: ["family", "alone"], kw: ["caregiver", "care partner", "spouse", "family", "how to help", "partner with ms", "burnout", "support"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
