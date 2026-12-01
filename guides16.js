/* Next Move field guides, part 16: "Is it...?" grp "isit". Quick triage for scary symptoms: how urgent is it and who to call.
   Each guide sorts the symptom into 911 now, today, this week, or keep an eye on it. Not medical advice, and not a diagnosis. */
(() => {
const AHA = ["American Heart Association: Warning signs of a heart attack", "https://www.heart.org/en/health-topics/heart-attack/warning-signs-of-a-heart-attack"];
const AHAS = ["American Heart Association: Heart attack, stroke, and cardiac arrest symptoms", "https://www.heart.org/en/about-us/heart-attack-and-stroke-symptoms"];
const VAHA = ["VA Health Library: Symptoms of a heart attack (aspirin only if 911 says so)", "https://www.veteranshealthlibrary.va.gov/3,82005"];
const MAYOHA = ["Mayo Clinic: Heart attack first aid", "https://www.mayoclinic.org/first-aid/first-aid-heart-attack/basics/art-20056679"];
const ACEPHA = ["American College of Emergency Physicians: Heart attack, know when to go", "https://www.emergencyphysicians.org/article/know-when-to-go/heart-attack"];
const ACEP = ["American College of Emergency Physicians: Know when to go to the ER", "https://www.emergencyphysicians.org/know-when-to-go"];
const ASA = ["American Stroke Association: Stroke warning signs", "https://www.stroke.org/en/about-stroke/stroke-symptoms"];
const NMSREL = ["National MS Society: Managing relapses", "https://www.nationalmssociety.org/managing-ms/treating-ms/managing-relapses"];
const AADABC = ["American Academy of Dermatology: ABCDEs of melanoma", "https://www.aad.org/public/diseases/skin-cancer/abcdes-melanoma"];
const AADCHK = ["American Academy of Dermatology: How to check your skin", "https://www.aad.org/public/diseases/skin-cancer/find/check-skin"];
const SCF = ["Skin Cancer Foundation: Melanoma warning signs and the ugly duckling", "https://www.skincancer.org/skin-cancer-information/melanoma/melanoma-warning-signs-and-images/"];
const CCSKIN = ["Cleveland Clinic: Skin self-exam", "https://my.clevelandclinic.org/health/diagnostics/8648-skin-self-exam"];
const ALZ10 = ["Alzheimer's Association: 10 early signs and symptoms", "https://www.alz.org/alzheimers-dementia/10_signs"];
const NIAMEM = ["National Institute on Aging: Memory problems, forgetfulness, and aging", "https://www.nia.nih.gov/health/memory-loss-and-forgetfulness/memory-problems-forgetfulness-and-aging"];
const NINDSD = ["NINDS: The dementias (reversible causes, PDF)", "https://www.ninds.nih.gov/sites/default/files/2025-05/21-NS-2252.pdf"];
const SAGE = ["Ohio State Wexner Medical Center: Free take-home memory screening test", "https://wexnermedical.osu.edu/brain-spine-neuro/memory-disorders/sage"];
const NIDIBS = ["NIDDK: IBS symptoms and causes", "https://www.niddk.nih.gov/health-information/digestive-diseases/irritable-bowel-syndrome/symptoms-causes"];
const NIDAPP = ["NIDDK: Appendicitis symptoms", "https://www.niddk.nih.gov/health-information/digestive-diseases/appendicitis/symptoms-causes"];
const CCAPP = ["Cleveland Clinic: Appendicitis", "https://my.clevelandclinic.org/health/diseases/8095-appendicitis"];
const CDCVTE = ["CDC: Blood clots (DVT and PE) signs and symptoms", "https://www.cdc.gov/blood-clots/about/index.html"];
const CDCVTEH = ["CDC: Blood clots after a hospital stay or surgery", "https://www.cdc.gov/blood-clots/risk-factors/ha-vte.html"];
const CDCSEP = ["CDC: About sepsis", "https://www.cdc.gov/sepsis/about/index.html"];
const NIDUTI = ["NIDDK: Bladder infection (UTI) in adults", "https://www.niddk.nih.gov/health-information/urologic-diseases/bladder-infection-uti-in-adults/symptoms-causes"];
const AAAAI = ["AAAAI: Anaphylaxis", "https://www.aaaai.org/conditions-treatments/allergies/anaphylaxis"];
const MLANA = ["MedlinePlus: Anaphylaxis", "https://medlineplus.gov/ency/article/000844.htm"];
const CCANA = ["Cleveland Clinic: Anaphylaxis (don't swap an antihistamine for epinephrine)", "https://my.clevelandclinic.org/health/diseases/8619-anaphylaxis"];
const CDCTBI = ["CDC: Mild TBI and concussion danger signs in adults", "https://www.cdc.gov/traumatic-brain-injury/signs-symptoms/index.html"];
const CDCTBID = ["CDC: Concussion discharge instructions for adults (PDF)", "https://stacks.cdc.gov/view/cdc/158925/cdc_158925_DS1.pdf"];
const AARPHEAD = ["AARP: What to do after you hit your head", "https://www.aarp.org/health/conditions-treatments/what-to-do-after-head-injury/"];
const USPSTF = ["U.S. Preventive Services Task Force: A and B recommendations", "https://www.uspreventiveservicestaskforce.org/uspstf/recommendation-topics/uspstf-a-and-b-recommendations"];
const MHF = ["MyHealthfinder (HHS): Personalized checkup and screening list", "https://odphp.health.gov/myhealthfinder"];
const MCWELL = ["Medicare.gov: Yearly wellness visits", "https://www.medicare.gov/coverage/yearly-wellness-visits"];

const NOTE = "Not medical advice, and not a diagnosis. When in doubt, call. Nobody gets in trouble for a false alarm.";
// Typed notes only: no feeling, place, or body boosts, so "anxious" alone never pulls up a heart attack guide.
const P = (o) => ({ kw: o.kw || [] });

window.GUIDES = window.GUIDES || [];
window.GUIDES.push(
{
  id: "isitstart", grp: "isit", title: "Is It Serious? Start Here", short: "Four levels: 911, today, this week, or watch it", mins: 3, e: 1,
  voice: "You don't have to figure out what it is. You only have to figure out how fast to move.",
  callouts: ["911: can't breathe, chest, stroke signs, passing out.", "Today: getting worse, fever with pain, can't keep water down.", "This week: new, odd, or not going away.", "Watch it: mild, familiar, getting better."],
  steps: [
    "911 now: trouble breathing, chest pain or pressure, stroke signs (face, arm, speech, sudden vision or balance), passing out, a seizure, heavy bleeding, sudden worst-ever headache, or confusion that's new.",
    "ER or urgent care today: pain that keeps getting worse, fever with bad pain, can't keep fluids down, a head bump while on blood thinners, a leg that's swollen and sore on one side, or a cut that needs stitches.",
    "Call your doctor this week: a new symptom that's hanging around, a mole that's changing, memory slips that worry you or your family, belly changes that aren't your usual.",
    "Watch it: mild, familiar, and getting better. Write down what, when, and how bad (0 to 10). If it turns worse or new signs show up, move up a level.",
    "Not sure which level? Many insurance cards have a free 24/7 nurse line on the back. They triage for a living. Poison help is 1-800-222-1222. Crisis is 988.",
    "Urgent care fits sprains, UTIs, small cuts, and rashes. Chest pain, stroke signs, trouble breathing, and bad head injuries go to the ER, not urgent care.",
    "Already have a guide for it here: Stroke Check, Overheating, Relapse or Pseudo-Relapse, I've Fallen. The rest of this section covers the other usual scares.",
    NOTE
  ],
  shortcut: "Breathing, chest, stroke signs, passing out: 911. Getting worse: today. New and lingering: this week. Mild and fading: write it down.",
  cheese: "Start a note on your phone the moment something feels off: time it started, what you were doing, what it feels like. Doctors ask exactly those three things.",
  avoid: ["Don't drive yourself if it might be heart, stroke, or you might pass out.", "Don't wait for it to get bad enough to feel sure.", "Don't search symptoms for an hour before calling. Call, then search."],
  sources: [ACEP, AHAS, ASA],
  m: P({ kw: ["worried about a symptom", "health scare", "er or urgent care", "urgent care", "nurse line", "health check", "quick check", "screening"] })
},
{
  id: "isitheart", grp: "isit", urg: true, title: "Is It a Heart Attack?", short: "Chest pressure, arm or jaw pain, short of breath", mins: 2, e: 1,
  voice: "If you're asking, call. Heart attacks are often a slow squeeze, not the movie grab-your-chest moment.",
  callouts: ["Chest pressure, squeeze, or fullness.", "Spreads: arm, back, neck, jaw, stomach.", "Short of breath, cold sweat, sick, dizzy.", "Call 911. Don't drive yourself."],
  steps: [
    "The classic sign is discomfort in the center of the chest lasting more than a few minutes, or that goes away and comes back. It can feel like pressure, squeezing, fullness, burning, or pain.",
    "It can spread to one or both arms, the back, neck, jaw, or stomach.",
    "Other signs: shortness of breath (with or without chest pain), a cold sweat, nausea, lightheadedness, or unusual tiredness. Women, older adults, and people with diabetes more often get these quieter signs.",
    "Any of these: call 911. Unlock the door, sit down, and stop moving around.",
    "Aspirin: only if the 911 dispatcher tells you to. It can be dangerous for some people. Never delay the call to find one.",
    "Take your own nitroglycerin only if a doctor prescribed it to you.",
    "Panic attack or heart? You can't safely tell them apart yourself, especially the first time. If you don't know the cause, treat it as your heart.",
    "MS hug, heartburn, or pulled muscle? Same rule. New chest pressure gets ruled out as heart first.",
    NOTE
  ],
  shortcut: "Chest pressure, or arm, jaw, or back pain with short breath or sweat: 911. Aspirin only if they say so.",
  cheese: "The ambulance can run an ECG on the way and call ahead, so the heart team is waiting at the door.",
  avoid: ["Don't drive yourself or let someone drive you instead of calling 911.", "Don't wait to see if it passes.", "Don't take aspirin and wait for it to work. It doesn't treat the attack."],
  sources: [AHA, AHAS, VAHA, MAYOHA, ACEPHA],
  m: P({ head: ["anxious", "overwhelmed"], kw: ["heart attack", "chest pain", "chest pressure", "chest tight", "tight chest", "chest hurts", "left arm", "jaw pain", "cold sweat", "short of breath", "cant breathe", "angina", "panic attack", "elephant on my chest"] })
},
{
  id: "isitstrokems", grp: "isit", urg: true, title: "Is It a Stroke or My MS?", short: "Sudden means 911. Slow means check first", mins: 3, e: 1,
  voice: "MS doesn't make you immune to strokes. Speed is the tell. Seconds to minutes: 911. Hours to days: the relapse check.",
  callouts: ["Came on in seconds or minutes? 911.", "Face, arm, speech, vision, balance.", "Built up over hours or days? Relapse check.", "Old symptom, hot day? Cool down first."],
  steps: [
    "Stroke usually hits all at once: face droop, one arm or leg weak, slurred or strange speech, sudden vision loss or double vision, sudden loss of balance, or the worst headache of your life.",
    "Any of those, out of nowhere: call 911 and note the time you were last normal. Don't sort it out yourself. That's the hospital's job, and time matters.",
    "MS relapses usually build up over hours to days and last over 24 hours, often a new symptom or a clearly worse old one. Call your neurologist's office, not 911, unless it's affecting breathing, swallowing, or you can't walk safely.",
    "Pseudo-relapses are old symptoms flaring with heat, fever, infection, stress, or bad sleep. They fade once the trigger is fixed. The Relapse or Pseudo-Relapse guide walks through it.",
    "Gray zone, like numbness in one arm that started this morning? Use the stroke check first. If anything is sudden or one-sided with weakness, call 911.",
    "Tingling in hands or feet that comes and goes on a hot day is everyday MS for most people. Cool down, recheck in a few hours.",
    NOTE
  ],
  shortcut: "Sudden face, arm, speech, vision, or balance change: 911. Slow over hours or days: relapse check and a call to your neurologist.",
  avoid: ["Don't assume it's MS because you have MS.", "Don't wait for a sudden symptom to pass.", "Don't drive yourself to the ER with stroke signs."],
  sources: [ASA, NMSREL],
  m: P({ head: ["anxious", "overwhelmed"], kw: ["stroke or ms", "is it a stroke", "stroke", "relapse or stroke", "sudden numbness", "one side", "face droop", "slurred", "vision loss", "sudden weakness", "tia", "mini stroke"] })
},
{
  id: "isitmole", grp: "isit", title: "Does This Mole Look Bad?", short: "The ABCDE check and the odd-one-out rule", mins: 5, e: 1,
  voice: "Most moles are boring. You're looking for the one that's changing or doesn't match its neighbors.",
  callouts: ["A: halves don't match.", "B: ragged or blurry edge.", "C: more than one color.", "D: bigger than a pencil eraser. E: changing."],
  steps: [
    "A, Asymmetry: draw an imaginary line through it. The halves don't match.",
    "B, Border: ragged, notched, scalloped, or blurry edges.",
    "C, Color: more than one color, like tan, brown, and black, or patches of red, white, or blue.",
    "D, Diameter: bigger than a pencil eraser, about 6 mm. Melanomas can be smaller, so size alone doesn't clear it.",
    "E, Evolving: changing in size, shape, color, or height, or starting to itch, bleed, or crust.",
    "The odd one out: most of your moles look like each other. The one that looks different from the rest is the one to show a doctor.",
    "Also worth a visit: a sore that doesn't heal in a few weeks, a shiny or pearly bump, or a new dark streak under a nail.",
    "Any of these: book a dermatologist or your primary doctor. Not an emergency, but don't let it slide past a few weeks.",
    "Check monthly after a shower in good light. Full mirror plus a hand mirror, or have someone you trust check your back and scalp. Include palms, soles, between toes, and under nails.",
    "Take a photo of anything you're watching, with a coin or ruler next to it, same light each time. Changes are easier to see side by side.",
    NOTE
  ],
  shortcut: "Mismatched, ragged, multicolor, bigger than an eraser, or changing? Book a skin check. Monthly look, photo with a coin.",
  cheese: "Set a monthly repeating task here: \"Skin check after shower.\" Five minutes, one photo of anything you're watching.",
  avoid: ["Don't trust a photo or an app to clear a mole. A dermatologist uses a lighted scope.", "Don't pick at, shave, or try to remove it yourself.", "Don't skip the spots the sun never sees."],
  sources: [AADABC, AADCHK, SCF, CCSKIN],
  m: P({ head: ["anxious", "fine"], kw: ["mole", "moles", "skin cancer", "melanoma", "spot on my skin", "dark spot", "freckle", "skin check", "birthmark", "growth on skin", "changing mole", "itchy mole", "bleeding mole"] })
},
{
  id: "isitmemory", grp: "isit", title: "Is It Dementia or Just Forgetting?", short: "Normal slips vs. signs worth a doctor visit", mins: 4, e: 1,
  voice: "Forgetting a name and remembering it later is normal. Forgetting how to do a thing you've done a hundred times is worth a visit.",
  callouts: ["Normal: forget, then remember later.", "Worth a visit: daily life is slipping.", "Many causes are fixable.", "Bring someone who knows you."],
  steps: [
    "Usually normal: forgetting a name or appointment and remembering later, losing your keys sometimes, missing one bill, groping for a word now and then, a bad decision once in a while.",
    "Worth a doctor visit: asking the same thing over and over, trouble with a familiar recipe or the monthly bills, getting lost somewhere familiar, losing track of the date or season, trouble following a conversation, putting things in odd places and not being able to retrace steps, or big mood or personality changes.",
    "The key question: is it getting in the way of everyday life, and is it getting worse over months?",
    "Lots of things mimic dementia and can be treated: medication side effects (some sleep, bladder, allergy, and pain meds), depression, anxiety, poor sleep, thyroid problems, low vitamin B12, infections, alcohol, and head injuries.",
    "Already have MS, ADHD, or chronic pain? Brain fog from those is common and real. What matters is change from your own normal. The Cog Fog guide covers the MS side.",
    "Sudden confusion over hours or a day is different. That's 911 or the ER, not a memory appointment. It can be stroke, infection, or a medication problem.",
    "Want a quick check before the visit? Ohio State has a free 15-minute pen-and-paper screening test you can take at home and bring to your doctor. It's a screen, not a diagnosis.",
    "For the visit: bring a list of every med and supplement, examples of what's been slipping and since when, and someone who knows you well.",
    NOTE
  ],
  shortcut: "Forget and remember later: normal. Daily life slipping, getting worse over months: book a visit. Sudden confusion: ER.",
  avoid: ["Don't diagnose yourself from a list. Many causes are fixable.", "Don't wait years out of fear. Early answers mean more options.", "Don't skip mentioning every med, including over-the-counter sleep aids."],
  sources: [ALZ10, NIAMEM, NINDSD, SAGE],
  m: P({ head: ["anxious", "scattered", "scattered"], kw: ["dementia", "alzheimers", "memory loss", "forgetful", "forgetting things", "losing my memory", "memory", "brain fog", "confused", "keep forgetting", "cant remember", "senile"] })
},
{
  id: "isitbelly", grp: "isit", title: "Is It My IBS or Something Else?", short: "Red flags that aren't a normal flare", mins: 3, e: 1,
  voice: "IBS is miserable, but it follows a pattern. You're watching for anything that breaks your pattern.",
  callouts: ["Your usual pattern? Likely IBS.", "Blood, black stool, weight loss: call.", "Lower right pain that's worsening: ER.", "Can't keep fluids down: today."],
  steps: [
    "Usually IBS: cramping, bloating, gas, diarrhea or constipation that feels like your usual flare and eases after a bowel movement or with your usual plan.",
    "Call your doctor soon: blood in or on your stool, weight loss you can't explain, fever with belly symptoms, symptoms that wake you up at night, new or changed symptoms after 50, or a family history of colon cancer, celiac, or inflammatory bowel disease.",
    "ER today: black or tarry stool, a lot of blood, severe or steadily worsening pain, a hard or swollen belly, vomiting so you can't keep fluids down, or dizziness and very little pee.",
    "Appendicitis pattern: pain that starts near the belly button and moves low on the right, gets worse over hours, hurts more when you move, cough, or sneeze, often with nausea, fever, or no appetite. ER, not a wait-and-see.",
    "Fainting, severe pain with a racing heart, or a belly that's rigid like a board: 911.",
    "For flares that fit your pattern: your low-FODMAP plan, heat on the belly, small meals, water, and rest. Write down what you ate in the last day.",
    NOTE
  ],
  shortcut: "Your usual flare: ride it out. Blood, black stool, weight loss, night symptoms: call. Worsening lower-right pain or can't keep fluids down: ER.",
  avoid: ["Don't blame IBS for blood in your stool without a check.", "Don't take laxatives or anti-diarrhea meds for pain you've never had before until someone looks at it.", "Don't put off colon screening because your gut is always weird."],
  sources: [NIDIBS, NIDAPP, CCAPP],
  m: P({ head: ["pain", "anxious"], body: [2, 3], kw: ["ibs", "stomach pain", "belly pain", "stomach ache", "stomachache", "abdominal pain", "cramps", "blood in stool", "black stool", "diarrhea", "constipation", "appendix", "appendicitis", "bloated", "gut"] })
},
{
  id: "isitclot", grp: "isit", urg: true, title: "Is It a Blood Clot?", short: "One swollen, sore leg, or sudden short breath", mins: 3, e: 1,
  voice: "Sitting a lot raises clot risk. One leg swollen and sore is the thing to notice. Sudden short breath is the thing to act on.",
  callouts: ["One leg or arm: swollen, sore, warm, red.", "Call your doctor today.", "Sudden short breath, chest pain on breathing: 911.", "Move your ankles every hour."],
  steps: [
    "Deep vein clot (DVT) signs, usually in one leg or arm: swelling, pain or tenderness you can't explain, warmth, and red or darker skin. About half of people have no symptoms.",
    "Those signs: call your doctor today or go to urgent care. They'll likely do an ultrasound.",
    "Lung clot (PE) signs: sudden trouble breathing, chest pain that's worse with a deep breath or cough, a fast or irregular heartbeat, coughing up blood, or lightheadedness and fainting. That's 911.",
    "Higher risk: a recent hospital stay or surgery, long car or plane rides, sitting or lying down a lot, a cast, cancer, some hormones, being overweight, or a past clot.",
    "Lower the risk: get up or do ankle pumps every hour when sitting. Point and flex your feet 10 times, roll your ankles, squeeze your calves. Drink water.",
    "Both legs swollen at the end of a hot day, no pain, going down overnight? That's usually fluid, not a clot. Still mention it at your next visit.",
    NOTE
  ],
  shortcut: "One swollen, sore, warm leg: call today. Sudden short breath or chest pain when breathing: 911.",
  avoid: ["Don't massage a leg you think has a clot.", "Don't wait days on one swollen, painful leg.", "Don't sit through a long drive without stops."],
  sources: [CDCVTE, CDCVTEH],
  m: P({ head: ["anxious", "pain"], kw: ["blood clot", "clot", "dvt", "swollen leg", "leg swelling", "calf pain", "pulmonary embolism", "leg warm", "red leg", "short of breath"] })
},
{
  id: "isitinfect", grp: "isit", urg: true, title: "Is It a UTI, or Is It Sepsis?", short: "Bladder signs, kidney signs, and when it's 911", mins: 3, e: 1,
  voice: "A UTI is a nuisance. A UTI that spreads is an emergency. MS bladders get more UTIs, and UTIs fake relapses.",
  callouts: ["Burning, urgency, cloudy pee: call today.", "Fever, back or side pain: today, not tomorrow.", "Confused, clammy, racing heart: 911.", "Say: \"Could this be sepsis?\""],
  steps: [
    "Bladder infection signs: burning when you pee, needing to go often or urgently, cloudy, bloody, or strong-smelling pee, and lower belly pressure.",
    "Those signs: call your doctor or urgent care today for a urine test. With MS, an untreated UTI can make old symptoms flare.",
    "Kidney spread signs: fever, chills, pain in your back or side under the ribs, nausea or vomiting. Go to urgent care or the ER today.",
    "Sepsis is the body overreacting to any infection: UTI, skin, lungs, belly. Signs: confusion or disorientation, clammy or sweaty skin, extreme pain, fever, shivering, or feeling very cold, a fast heart rate or weak pulse, and shortness of breath.",
    "Infection plus any of those: 911 or the ER now. Say \"I'm worried about sepsis.\" Those words speed things up.",
    "Older adults and people with MS sometimes skip the burning and go straight to confusion or worse weakness. A sudden change with no other reason is worth a urine test.",
    NOTE
  ],
  shortcut: "Burning or urgency: urine test today. Fever with back pain: today. Infection plus confusion, clammy skin, or racing heart: 911, say sepsis.",
  avoid: ["Don't wait out a fever with back pain.", "Don't use leftover antibiotics.", "Don't assume new weakness is a relapse before ruling out a UTI."],
  sources: [NIDUTI, CDCSEP, NMSREL],
  m: P({ head: ["pain", "tired", "anxious"], kw: ["uti", "bladder infection", "burning pee", "burns when i pee", "urinary", "kidney infection", "sepsis", "chills", "cloudy urine", "back pain fever"] })
},
{
  id: "isitallergy", grp: "isit", urg: true, title: "Is It Just Hives, or Anaphylaxis?", short: "When an allergic reaction becomes 911", mins: 2, e: 1,
  voice: "Itchy skin alone is a bad afternoon. Itchy skin plus anything else, like throat, breathing, belly, or dizzy, is an emergency.",
  callouts: ["Throat tight, hoarse, wheezing: epinephrine, 911.", "Two body areas at once: same.", "Lie down, legs up.", "Hives only, breathing fine: watch closely."],
  steps: [
    "Anaphylaxis usually starts within 5 to 30 minutes of a sting, food, or medicine, and hits more than one part of the body.",
    "Emergency signs: throat tightness, hoarse voice, trouble swallowing, wheezing or trouble breathing, swelling of lips, tongue, or face, dizziness or fainting, vomiting or bad cramps, or a feeling that something awful is happening.",
    "Have an epinephrine injector? Use it right away into the outer thigh, then call 911, even if you feel better. Antihistamine pills are not a substitute.",
    "No injector: call 911 now. Lie down with legs raised, unless you're having trouble breathing; then sit up.",
    "Hives or itching only, breathing and swallowing fine: an antihistamine and close watching are reasonable. Anything new shows up: treat it as the emergency above.",
    "Fire ant, bee, or wasp stings: one or a few with local swelling is normal. Swelling far from the sting, or any emergency sign above, is not.",
    "Had a big reaction once? Ask your doctor about carrying epinephrine and seeing an allergist.",
    NOTE
  ],
  shortcut: "Throat, breathing, swelling, dizzy, or two body areas at once: epinephrine, then 911. Hives only: watch closely.",
  avoid: ["Don't wait for an antihistamine to kick in when breathing is involved.", "Don't stand up fast or walk around during a severe reaction.", "Don't skip the ER after using epinephrine. Symptoms can come back."],
  sources: [AAAAI, MLANA, CCANA],
  m: P({ head: ["anxious"], loc: ["home", "out", "car"], kw: ["allergic reaction", "hives", "anaphylaxis", "throat swelling", "swollen lips", "bee sting", "wasp sting", "fire ant", "stung", "epipen", "epinephrine"] })
},
{
  id: "isithead", grp: "isit", urg: true, title: "Hit My Head: ER or Not?", short: "Danger signs after a fall or bump", mins: 3, e: 1,
  voice: "Most bumps are just bumps. A few aren't, and the warning signs can show up hours later. So: check now, and have someone check on you.",
  callouts: ["Passed out, vomiting, worse headache: 911.", "On blood thinners or daily aspirin: get checked today.", "Confused, slurred, one side weak: 911.", "Someone checks on you for 24 hours."],
  steps: [
    "911 or the ER right away: a headache that gets worse and won't quit, repeated vomiting, slurred speech, weakness or numbness, a seizure, one pupil bigger than the other, getting more confused or agitated, very drowsy or hard to wake, or passing out, even briefly.",
    "Get checked today even if you feel fine: you take a blood thinner or daily aspirin, you're over 65, or you can't remember the fall. Bleeding inside the skull can be slow.",
    "Neck pain or tingling in your arms or legs after the fall: stay still and call 911.",
    "None of the above? Rest, ice the bump, use acetaminophen for pain if it's safe for you, and have someone check on you over the next day.",
    "Mild concussion signs, like a headache, fogginess, light or noise sensitivity, or feeling off, usually ease over days to a couple of weeks. Rest your brain first, then ease back in.",
    "Falls with MS or a cane: tell your doctor about every fall, even small ones. The I've Fallen guide covers getting up safely.",
    NOTE
  ],
  shortcut: "Worse headache, vomiting, confusion, passed out: 911. On blood thinners: get checked today. Otherwise rest, ice, and someone checks on you.",
  avoid: ["Don't drive yourself after a hard knock.", "Don't stay alone the first night if the bump was hard.", "Don't take ibuprofen or aspirin for the headache until a doctor says it's OK. They can make bleeding worse."],
  sources: [CDCTBI, CDCTBID, AARPHEAD],
  m: P({ head: ["anxious", "scattered"], kw: ["hit my head", "head injury", "bumped my head", "concussion", "fell and hit", "head bump", "knocked out", "blood thinner"] })
},
{
  id: "isitdue", grp: "isit", title: "Checkups You Might Be Due For", short: "Quick screening list by age, in plain English", mins: 4, e: 1,
  voice: "Screenings are the boring kind of health check. That's the point. Catching things while they're boring.",
  callouts: ["Blood pressure: every adult.", "Colon: 45 to 75.", "Diabetes: 35 to 70 if overweight.", "Ask for a yearly wellness visit."],
  steps: [
    "Every adult: blood pressure, depression screening, and questions about alcohol, drugs, and smoking. Anxiety screening up to 64.",
    "Once in your life, age 18 to 79: hepatitis C. Age 15 to 65: HIV, at least once.",
    "Colon cancer: age 45 to 75. Colonoscopy, or a stool test you do at home. Ask which fits you.",
    "Diabetes and prediabetes: age 35 to 70 if you're overweight. A simple blood test.",
    "Cholesterol and heart risk: age 40 to 75, your doctor estimates your 10-year risk to decide on a statin.",
    "Lung cancer: age 50 to 80 with a 20 pack-year smoking history (a pack a day for 20 years) who still smoke or quit within 15 years. Yearly low-dose CT.",
    "Men 65 to 75 who ever smoked: a one-time belly ultrasound for an aortic aneurysm. Women: mammograms 40 to 74 and cervical screening 21 to 65.",
    "65 and up with fall risk: exercise programs for balance and strength.",
    "Skin checks and memory checks aren't routine screenings, but ask if you notice changes. The mole and memory guides here cover what to look for.",
    "On Medicare? The yearly wellness visit is free and builds you a screening plan. HHS also has a free tool that makes your personal list by age and sex.",
    "Not medical advice. Your doctor may change these based on your history, like MS, family history, or meds."
  ],
  shortcut: "Blood pressure always. Hep C and HIV once. Colon 45 to 75. Diabetes 35 to 70 if overweight. Ask for a yearly wellness visit.",
  cheese: "Add one task: \"Ask my doctor what screenings I'm due for.\" Bring this list. Done in one visit.",
  avoid: ["Don't skip colon screening because the prep sounds bad. Ask about the at-home stool test.", "Don't assume your specialist is tracking general screenings. Usually that's your primary doctor.", "Don't stop screenings without asking when you get older. Some end at 75, some don't."],
  sources: [USPSTF, MHF, MCWELL],
  m: P({ head: ["fine"], kw: ["screening", "screenings", "checkup", "check up", "physical", "wellness visit", "colonoscopy", "colon cancer", "blood pressure", "cholesterol", "diabetes test", "what tests", "preventive", "health check"] })
}
);
})();
