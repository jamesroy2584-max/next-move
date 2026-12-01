/* Next Move field guides, part 23 (v135): Home nurse. grp "home". Sick-day care for common ailments and fatigue,
   written for someone with MS, chronic pain, IBS, and dry-everything. What to do, what to watch, when to call.
   Pairs with the Feeling sick / Wiped out finders on the Health tab. Not medical advice. */
(() => {
const CDCFLU = ["CDC: Flu, what to do if you get sick", "https://www.cdc.gov/flu/takingcare/index.html"];
const CDCSIGN = ["CDC: Signs and symptoms of flu (emergency warning signs)", "https://www.cdc.gov/flu/signs-symptoms/index.html"];
const CDCRESP = ["CDC: About respiratory illnesses (when to stay home, when to get care)", "https://www.cdc.gov/respiratory-viruses/about/index.html"];
const CDCCARE = ["CDC: Caring for someone sick with flu", "https://www.cdc.gov/flu/takingcare/caring-for-someone.html"];
const MAYOFEV = ["Mayo Clinic: Fever first aid", "https://www.mayoclinic.org/first-aid/first-aid-fever/basics/art-20056685"];
const MAYOFEV2 = ["Mayo Clinic: Fever treatment, quick guide", "https://www.mayoclinic.org/diseases-conditions/fever/in-depth/fever/art-20050997"];
const MLFEV = ["MedlinePlus: Fever", "https://medlineplus.gov/ency/article/003090.htm"];
const NHSFEV = ["NHS: High temperature (fever) in adults", "https://www.nhs.uk/conditions/fever-in-adults/"];
const NHSCOLD = ["NHS: Common cold", "https://www.nhs.uk/conditions/common-cold/"];
const NHSFLU = ["NHS: Flu", "https://www.nhs.uk/conditions/flu/"];
const NHSTHR = ["NHS: Sore throat", "https://www.nhs.uk/conditions/sore-throat/"];
const NHSCOUGH = ["NHS: Cough", "https://www.nhs.uk/conditions/cough/"];
const NHSSIN = ["NHS: Sinusitis", "https://www.nhs.uk/conditions/sinusitis-sinus-infection/"];
const NHSDV = ["NHS: Diarrhoea and vomiting", "https://www.nhs.uk/conditions/diarrhoea-and-vomiting/"];
const NHSDEH = ["NHS: Dehydration", "https://www.nhs.uk/conditions/dehydration/"];
const NHSNAU = ["NHS: Feeling sick (nausea)", "https://www.nhs.uk/conditions/feeling-sick-nausea/"];
const NIDDKGE = ["NIDDK: Viral gastroenteritis (stomach flu)", "https://www.niddk.nih.gov/health-information/digestive-diseases/viral-gastroenteritis"];
const MLDEH = ["MedlinePlus: Dehydration", "https://medlineplus.gov/dehydration.html"];
const NIDDKCON = ["NIDDK: Constipation", "https://www.niddk.nih.gov/health-information/digestive-diseases/constipation"];
const NHSCON = ["NHS: Constipation", "https://www.nhs.uk/conditions/constipation/"];
const NIDDKGERD = ["NIDDK: Acid reflux (GER and GERD) in adults", "https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults"];
const NHSHB = ["NHS: Heartburn and acid reflux", "https://www.nhs.uk/conditions/heartburn-and-acid-reflux/"];
const NHSHAY = ["NHS: Hay fever", "https://www.nhs.uk/conditions/hay-fever/"];
const TFS = ["AAAAI: National Allergy Bureau pollen counts", "https://pollen.aaaai.org/"];
const AADBURN = ["American Academy of Dermatology: How to treat a first-degree, minor burn", "https://www.aad.org/public/everyday-care/injured-skin/burns/treat-minor-burns"];
const AADSUN = ["American Academy of Dermatology: How to treat a sunburn", "https://www.aad.org/news/how-to-treat-a-sunburn"];
const AADITCH = ["American Academy of Dermatology: How to relieve itchy skin", "https://www.aad.org/public/everyday-care/itchy-skin/itch-relief/relieve-itchy-skin"];
const NHSCUT = ["NHS: Cuts and grazes", "https://www.nhs.uk/conditions/cuts-and-grazes/"];
const MLCUT = ["MedlinePlus: Cuts and puncture wounds", "https://medlineplus.gov/ency/article/000043.htm"];
const NHSBURN = ["NHS: Burns and scalds", "https://www.nhs.uk/conditions/burns-and-scalds/"];
const FIREANT = ["Texas A&M AgriLife: Fire ant medical information", "https://fireant.tamu.edu/manage/medical-information/"];
const NHSBITE = ["NHS: Insect bites and stings", "https://www.nhs.uk/conditions/insect-bites-and-stings/"];
const TICK = ["CDC: What to do after a tick bite", "https://www.cdc.gov/ticks/after-a-tick-bite/index.html"];
const ANAPH = ["AAAAI: Anaphylaxis", "https://www.aaaai.org/conditions-treatments/allergies/anaphylaxis"];
const NHSITCH = ["NHS: Itchy skin", "https://www.nhs.uk/conditions/itchy-skin/"];
const NHSDIZ = ["NHS: Dizziness", "https://www.nhs.uk/conditions/dizziness/"];
const NHSVERT = ["NHS: Vertigo", "https://www.nhs.uk/conditions/vertigo/"];
const NHSNOSE = ["NHS: Nosebleed", "https://www.nhs.uk/conditions/nosebleed/"];
const NHSTIRED = ["NHS: Tiredness and fatigue", "https://www.nhs.uk/symptoms/tiredness-and-fatigue/"];
const NMSSFAT = ["National MS Society: Fatigue management (for professionals)", "https://www.nationalmssociety.org/for-professionals/for-healthcare-professionals/managing-and-treating-ms/symptom-management/fatigue-management"];
const VAFAT = ["National MS Society and VA: Fatigue in MS (flyer)", "https://www.va.gov/MS/RESOURCES/Brochures/NMSS_flyer_fatigue.pdf"];
const NMSSREL = ["National MS Society: Managing relapses", "https://www.nationalmssociety.org/managing-ms/treating-ms/managing-relapses"];
const NMSSHEAT = ["National MS Society: Acing temperature control", "https://www.nationalmssociety.org/news-and-magazine/momentum-magazine/living-well/acing-temperature-control"];
const NMSSENERGY = ["National MS Society: Tips to conserve energy", "https://www.nationalmssociety.org/news-and-magazine/momentum-magazine/living-well/tips-to-conserve-energy"];
const CDCPEM = ["CDC: Symptoms of ME/CFS (post-exertional malaise)", "https://www.cdc.gov/me-cfs/signs-symptoms/"];
const SJOFAT = ["Sjögren's Foundation: 13 types of Sjögren's fatigue", "https://sjogrens.org/blog/2019/13-types-of-sjogrens-fatigue"];
const AUTBURN = ["Raymaker et al., Defining autistic burnout (Autism in Adulthood, 2020)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7313636/"];
const L988 = ["988 Suicide and Crisis Lifeline", "https://988lifeline.org/"];

const M = (o) => ({ head: ["tired", "pain", "fine"], loc: ["home", "bed"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "sick", "ill", "home care", "nurse", "home remedy", "feel bad", "under the weather"])] });

window.GUIDES = window.GUIDES || [];
window.GUIDES.push(
{
  id: "homekit", grp: "home", title: "The Sick-Day Shelf", short: "Stock it once, so being sick takes zero shopping", mins: 6, e: 1,
  voice: "Future sick you can't drive to the store. Present you can.",
  callouts: ["Thermometer and a notepad.", "Fluids that keep: rehydration packets, broth.", "Plain low-FODMAP food that keeps.", "Pharmacy basics, checked with your pharmacist."],
  steps: [
    "Pick one spot: a basket or one shelf you can reach without bending. Everything for being sick goes there and nowhere else.",
    "A digital thermometer. A fever changes the plan, and \"I feel hot\" doesn't tell your doctor much. Log readings in the Feeling sick plan.",
    "Fluids that keep: oral rehydration packets, electrolyte drink powder, broth or bouillon, ginger or peppermint tea bags. Stomach bugs drain salt as well as water.",
    "Food you can eat when you can barely stand: plain rice cups, saltines, rice cakes, instant oats, canned chicken, peanut butter. All low-FODMAP in normal portions.",
    "Pharmacy basics, after a 2-minute chat with your pharmacist about your med list: fever and pain reducer, salt-water nose spray, throat lozenges, a non-drowsy allergy pill, antacid, petroleum jelly, bandages, hydrocortisone cream, and a cold pack. Ask which cold and allergy medicines are safe with nerve pain meds; drowsy ones stack.",
    "Comfort: a big refillable water bottle with a straw, a trash can with a lid for tissues, a fan, a spare pillowcase, and a phone charger that reaches the bed.",
    "Tape a card inside the lid: your doctor's office number, the after-hours line, the nurse line from your insurance card, your neurologist, your pharmacy, and your med list. Sick brain can't look things up.",
    "Twice a year, check dates and refill what you used. Daylight saving weekends are an easy reminder.",
  ],
  shortcut: "Thermometer, rehydration packets, saltines, and a card with phone numbers. Start there.",
  avoid: ["Don't buy combo cold medicines without checking the label. Many contain acetaminophen, and doubling up is easy.", "Don't stock a drowsy allergy or sleep aid without asking your pharmacist. It stacks with nerve pain meds."],
  sources: [CDCFLU, NHSDV, MAYOFEV],
  m: M({ head: ["fine", "bored"], kw: ["first aid kit", "medicine cabinet", "sick kit", "supplies", "prepare for flu season", "what to keep at home"] })
},
{
  id: "homesickms", grp: "home", title: "Getting Sick With MS", short: "Infections, fever, and MS meds: what changes", mins: 5, e: 1,
  voice: "A cold is a cold. A cold with MS comes with a few extra rules.",
  callouts: ["Cool cloth: fever can make old symptoms flare.","Fan on. Stay cool.","Call earlier than other people would, and tell the neurologist.","New symptoms past 24 hours get a call."],
  steps: [
    "Infections and fever can make old MS symptoms come back for a while: more numbness, weakness, fatigue, balance trouble. This is often called a pseudo-relapse. It usually settles as the infection clears and your temperature comes down.",
    "Cool the fever. Cool cloths, light layers, a fan, and fever medicine if it's OK for you. Lower temperature often means quieter MS symptoms.",
    "On an MS drug that affects your immune system, like an infusion? Call your neurologist's office when you're sick, especially with a fever. They may want to check you before your next dose. Infections can be more serious on these drugs.",
    "Call your regular doctor earlier than a healthy person would. Flu antivirals work best started in the first day or two, and people with health conditions qualify.",
    "Bladder infections are common with MS and can quietly trigger a symptom flare. Burning, going often, cloudy or smelly pee, or a flare with no other cause: get a urine test.",
    "New symptoms, or old ones lasting more than a day after the fever's gone: call your neurologist. It could be a real relapse, and they decide whether to treat it.",
    "After you're better, expect fatigue to hang on for days. Pace your way back.",
  ],
  shortcut: "Sick plus MS: cool the fever, call your doctor early, and tell your neurologist.",
  avoid: ["Don't wait out a fever on an immune-affecting MS drug. Call.", "Don't assume every flare while sick is a pseudo-relapse. New symptoms get a call."],
  sources: [NMSSREL, NMSSHEAT, CDCFLU],
  m: M({ kw: ["ms infection", "pseudo relapse", "pseudorelapse", "ms fever", "tysabri infection", "infusion infection", "uti ms", "sick with ms"] })
},
{
  id: "homecold", grp: "home", title: "Cold and Stuffy Nose", short: "Rest, fluids, steam, and when it isn't just a cold", mins: 4, e: 1,
  voice: "Antibiotics don't touch a cold. Time, fluids, and a box of tissues do.",
  callouts: ["Rest more than seems fair.", "A drink every hour.", "Steam or salt-water spray.", "Honey in warm tea."],
  steps: [
    "Most colds run about a week, sometimes two. You can't speed it up much, but you can make it easier.",
    "Rest. Cancel what you can. Your immune system works better when you're horizontal.",
    "A drink every hour you're awake: water, warm tea, broth. The glass counter in the Feeling sick plan keeps count for you.",
    "Stuffy nose: steam from a shower, salt-water nose spray, or a humidifier at night. Sleep with your head up a little.",
    "Sore throat or cough: warm tea or hot water with lemon and honey.",
    "Cold medicine is optional. Check labels for acetaminophen so you don't double up, and ask the pharmacist which ones won't stack drowsiness with your nerve pain meds.",
    "Wash hands, cough into your elbow, and keep away from others until you've had no fever for 24 hours and feel better overall.",
  ],
  shortcut: "Rest, a drink every hour, steam for the stuffiness.",
  avoid: ["Don't ask for antibiotics for a cold. They don't work on viruses.", "Don't stack two cold medicines with the same ingredients."],
  sources: [NHSCOLD, CDCRESP, NHSSIN],
  m: M({ kw: ["cold", "common cold", "stuffy nose", "runny nose", "congestion", "sneezing", "sinus", "sinus pressure", "head cold"] })
},
{
  id: "homeflu", grp: "home", title: "Flu, COVID, and Bad Bugs", short: "Fever and aches: call early, rest hard, know the danger signs", mins: 5, e: 1,
  voice: "Flu is the bug that makes a cold look polite.",
  callouts: ["Call the doctor in the first day or two.", "Stay home, away from people.", "Fluids and fever medicine, logged.", "Log temps and doses. Know the emergency signs."],
  steps: [
    "Fever, chills, body aches, and being knocked flat suggest flu, COVID, or something like them. A home test can sort COVID; your doctor can test for flu.",
    "Call your doctor's office early. With MS or other health conditions, you're in the group where antiviral medicine is worth it, and it works best started within a day or two.",
    "Stay home and away from others, including people in your house if you can. A mask helps when you can't avoid people.",
    "Fluids all day, small and often. Pale yellow pee means you're keeping up.",
    "Fever medicine for comfort if it's OK for you. Log the time in the sick-day log so you don't double-dose.",
    "Emergency signs in adults: trouble breathing, chest pain or pressure that won't go away, confusion or can't wake up, seizures, not peeing, severe weakness, or getting better then worse again. Any of those, get emergency care.",
    "You can go back to normal life when you've had no fever for 24 hours without fever medicine and you're getting better overall. Take extra care for the next few days.",
  ],
  shortcut: "Fever and aches: call your doctor today, stay home, fluids, and watch for the emergency signs.",
  avoid: ["Don't tough it out for days before calling. The antiviral window is short.", "Don't go back to normal the day the fever breaks. Wait 24 hours fever-free without medicine."],
  sources: [CDCFLU, CDCSIGN, CDCRESP, CDCCARE],
  m: M({ kw: ["flu", "influenza", "covid", "coronavirus", "fever and chills", "body aches", "antiviral", "tamiflu", "virus", "rsv"] })
},
{
  id: "homefever", grp: "home", title: "Fever", short: "Taking it, treating it, and the numbers that mean call", mins: 4, e: 1,
  voice: "A fever is your body turning up the heat on a germ. Your job is fluids and comfort.",
  callouts: ["100.4°F or higher counts.","Fluids, often.","Light layers, not a pile of blankets.","Medicine timed and logged. 103°F, or 3 days: call."],
  steps: [
    "A temperature of 100.4°F (38°C) or higher counts as a fever.",
    "Up to about 102°F, you don't have to treat it. Rest and drink fluids. Treat it for comfort, or if heat is making your MS symptoms worse.",
    "Drink plenty. Dress light. Use a light blanket only while you have chills.",
    "Fever medicine, if it's OK for you: acetaminophen or ibuprofen, as the label says. Many cold medicines contain acetaminophen too, so count those. Log the time.",
    "Call your doctor if your temperature is 103°F or higher, a fever lasts more than 3 days, or the medicine isn't bringing it down.",
    "Get care right away for fever with a stiff neck, bad headache, new rash, confusion, trouble breathing, chest pain, repeated vomiting, pain when you pee, or belly pain.",
    "On an immune-affecting MS drug? Any fever gets a call to your neurologist's office.",
  ],
  shortcut: "Fluids, light layers, medicine if you need comfort. 103°F or 3 days: call.",
  avoid: ["Don't bundle up to \"sweat it out.\" It raises your temperature and your MS symptoms.", "Don't take two products with acetaminophen."],
  sources: [MAYOFEV, MAYOFEV2, MLFEV, NHSFEV],
  m: M({ kw: ["fever", "temperature", "chills", "high temperature", "how high is too high", "thermometer", "running a fever"] })
},
{
  id: "homethroat", grp: "home", title: "Sore Throat", short: "Gargle, soothe, and when to ask about strep", mins: 3, e: 1,
  voice: "Swallowing glass is not a vibe. Salt water helps.",
  callouts: ["Warm salt-water gargle.","Cold, soft, or warm drinks.","Lozenges or hard candy.","Steam helps. Can't swallow or breathe: ER."],
  steps: [
    "Most sore throats are viral and get better within a week.",
    "Gargle warm salt water: half a teaspoon of salt in a cup of warm water. Gargle and spit, a few times a day.",
    "Drink a lot. Cold water, popsicles, ice chips, warm tea, soup. Soft foods.",
    "Lozenges or hard candy keep your throat wet. Sugar-free if dry mouth is an issue for you.",
    "A humidifier or steamy shower helps, especially with dry-mouth conditions.",
    "Fever, white patches on your tonsils, swollen neck glands, and no cough together: ask your doctor about a strep test.",
    "Trouble breathing, can't swallow your own spit, drooling, or a muffled voice: go to the ER.",
  ],
  shortcut: "Salt-water gargle, lots of fluids, lozenges. Not better in a week: call.",
  avoid: ["Don't ignore drooling or trouble breathing with a sore throat. ER.", "Don't use numbing sprays all day; they can hide a worsening problem."],
  sources: [NHSTHR],
  m: M({ kw: ["sore throat", "throat", "strep", "tonsils", "swallowing hurts", "scratchy throat", "laryngitis"] })
},
{
  id: "homecough", grp: "home", title: "Cough", short: "Ease it, sleep through it, and the 3-week rule", mins: 3, e: 1,
  voice: "Most coughs clear in 3 to 4 weeks. It just feels like longer.",
  callouts: ["Fluids to thin it.","Hot lemon and honey.","Head up at night.","Check the tissue: blood, or breathless, get seen."],
  steps: [
    "Most coughs come from a cold or flu and clear up on their own within 3 to 4 weeks.",
    "Rest and fluids. Fluids thin the mucus so it comes up easier.",
    "Hot lemon and honey: half a lemon and 1 to 2 teaspoons of honey in a mug of hot water.",
    "Prop your head up at night. If reflux is part of it, raise the head of the bed instead of stacking pillows.",
    "Cough medicine helps some people cough less. Ask a pharmacist; some cause drowsiness that stacks with nerve pain meds.",
    "Get seen urgently for coughing up blood, chest pain, trouble breathing, or a cough that gets very bad fast.",
    "Still coughing after 3 weeks, or losing weight without trying: see your doctor.",
  ],
  shortcut: "Fluids, hot lemon and honey, head up at night. 3 weeks: see the doctor.",
  avoid: ["Don't ignore coughing blood or breathlessness.", "Don't smoke or vape through it. It drags the cough out."],
  sources: [NHSCOUGH, CDCRESP],
  m: M({ kw: ["cough", "coughing", "chest cold", "bronchitis", "mucus", "phlegm", "night cough", "dry cough"] })
},
{
  id: "homestomach", grp: "home", title: "Stomach Bug", short: "Throwing up or diarrhea: sips, salts, and dehydration signs", mins: 5, e: 1,
  voice: "The goal isn't food. The goal is keeping enough fluid in you.",
  callouts: ["Tiny sips, often.","Rehydration drink, not juice or soda.","Plain low-FODMAP food when ready.","Wash hands, it spreads. Watch your pee."],
  steps: [
    "Throwing up usually stops in 1 to 2 days, diarrhea within 5 to 7. Most stomach bugs are viruses or food poisoning and get better at home.",
    "Tiny sips, often. A sip or two every few minutes, or ice chips. Big gulps come back up.",
    "If you're losing a lot, use an oral rehydration drink from the pharmacy. Skip fruit juice and soda; they can make diarrhea worse.",
    "Eat when you feel able. Plain and low-FODMAP: white rice, potatoes, eggs, plain chicken, a few saltines, a firm banana.",
    "Watch for dehydration: dark or smelly pee, peeing less, dry mouth, dizzy when you stand. Log glasses and bathroom trips in the sick-day log.",
    "Call your doctor today if you can't keep fluids down, still have dehydration signs after rehydration drinks, have bloody diarrhea, diarrhea over 7 days, or vomiting over 2 days.",
    "Call 911 for vomiting blood or what looks like coffee grounds, a stiff neck, a sudden severe headache or belly pain, or confusion.",
    "It spreads easily. Wash hands every time, clean the bathroom with bleach spray, don't cook for others, and stay away from people for 2 days after it stops.",
  ],
  shortcut: "Tiny sips every few minutes, rehydration drink, watch your pee.",
  avoid: ["Don't chug water after throwing up. Sips.", "Don't assume it's just an IBS flare if you have a fever or blood. Call."],
  sources: [NHSDV, NIDDKGE, MLDEH, NHSDEH],
  m: M({ kw: ["stomach bug", "stomach flu", "vomiting", "throwing up", "diarrhea", "food poisoning", "dehydration", "norovirus", "gastroenteritis", "nausea"] })
},
{
  id: "homeconst", grp: "home", title: "Constipation", short: "Water, low-FODMAP fiber, movement, and a footstool", mins: 4, e: 1,
  voice: "MS, nerve pain meds, and sitting a lot all slow things down. It's fixable.",
  callouts: ["A big glass of water.", "Low-FODMAP fiber, added slowly.", "Move a little.", "Feet up on a stool."],
  steps: [
    "Constipation means fewer or harder poops than normal for you. MS, pain meds, nerve pain meds, low fluids, and sitting a lot all contribute.",
    "Drink more. Fiber doesn't work without water.",
    "Add low-FODMAP fiber slowly: oats, 2 green kiwis a day, chia seeds, a small handful of berries. Too much at once means gas and cramps.",
    "Move a little every day. A slow walk or 5 minutes of seated marching.",
    "Try after a meal, when your gut naturally moves. Feet on a small stool so your knees are above your hips. Don't strain, and don't ignore the urge.",
    "Ask a pharmacist about a gentle laxative or stool softener. Some fiber products are high-FODMAP.",
    "See your doctor if it lasts more than 3 weeks, or with blood, black poop, or weight loss. A swollen, hard belly with vomiting and no gas: go to the ER.",
  ],
  shortcut: "Water, 2 kiwis or oats, a short walk, feet on a stool.",
  avoid: ["Don't load up on high-FODMAP fiber like inulin or chicory root. Ask first.", "Don't rely on stimulant laxatives every day without talking to your doctor."],
  sources: [NIDDKCON, NHSCON],
  m: M({ kw: ["constipation", "constipated", "can't poop", "hard stool", "bowel", "laxative", "fiber", "stool softener"] })
},
{
  id: "homereflux", grp: "home", title: "Heartburn and Reflux", short: "Upright after meals, smaller plates, raise the bed", mins: 4, e: 1,
  voice: "Gravity is free. Use it.",
  callouts: ["Smaller meals.","Upright 2 to 3 hours after eating.","Raise the head of the bed.","Last meal 3 hours before bed. Chest pain you can't place: 911."],
  steps: [
    "Heartburn is acid coming up from your stomach: burning behind the breastbone, a sour taste, sometimes a night cough.",
    "Stay upright for 2 to 3 hours after eating. No lying down right after a meal.",
    "Eat smaller meals. Big ones push acid up.",
    "Raise the head of your bed with blocks under the legs or a wedge. Extra pillows bend you at the waist and can make it worse.",
    "Notice triggers: fatty or fried food, chocolate, mint, coffee, alcohol, tomato. Some overlap with IBS triggers, which is handy.",
    "An antacid, as the label says, helps now and then. Needing something more than twice a week is worth a doctor visit.",
    "Not sure if it's heartburn or your heart? Call 911. Trouble swallowing, food sticking, vomiting blood, black poop, or weight loss: see your doctor.",
  ],
  shortcut: "Upright after meals, smaller plates, raise the head of the bed.",
  avoid: ["Don't self-diagnose chest pain as heartburn if it comes with shortness of breath, sweating, or arm or jaw pain. 911.", "Don't live on antacids for months without telling your doctor."],
  sources: [NIDDKGERD, NHSHB],
  m: M({ kw: ["heartburn", "acid reflux", "reflux", "gerd", "indigestion", "sour taste", "burning chest", "antacid"] })
},
{
  id: "homeallergy", grp: "home", title: "Allergies and Hay Fever", short: "Keep the pollen out, rinse it off, ask about non-drowsy meds", mins: 4, e: 1,
  voice: "Hay fever isn't a fever, and it has nothing to do with hay. It just feels like a cold that moved in for the season.",
  callouts: ["Windows closed on windy days.","Fresh air filter. Shower and change after outside.","Salt-water nose rinse.","Mask for yard work. Non-drowsy meds, checked."],
  steps: [
    "Sneezing, itchy watery eyes, and a runny nose with clear mucus usually means allergies, not a bug. Allergies don't cause a real fever.",
    "Know your season: trees are usually early spring, grass late spring and summer, weeds like ragweed late summer and fall. Some southern areas also get winter cedar pollen. Dust and pet allergies get worse indoors in winter. Check local pollen counts.",
    "Keep windows and doors closed on windy and high-pollen days. Change the AC filter in the house and car.",
    "Shower and change clothes after being outside. Pollen rides in on hair and fabric.",
    "Rinse your nose with salt water. Use distilled or boiled-then-cooled water for rinse bottles, never straight tap water.",
    "Ask a pharmacist about non-drowsy antihistamines or a steroid nose spray. Drowsy antihistamines stack with nerve pain meds.",
    "Wear a mask outside on bad days. Wheezing, chest tightness, or swelling of lips or tongue: get emergency care.",
  ],
  shortcut: "Windows shut, shower after outside, salt-water rinse, non-drowsy meds.",
  avoid: ["Don't use tap water in a nose rinse bottle.", "Don't take a drowsy antihistamine during the day without checking how it mixes with your meds."],
  sources: [TFS, NHSHAY],
  m: M({ kw: ["allergies", "cedar fever", "hay fever", "pollen", "sneezing", "itchy eyes", "antihistamine", "mountain cedar", "juniper"] })
},
{
  id: "homeskin", grp: "home", title: "Cuts, Scrapes, and Small Burns", short: "Stop, clean, protect, and watch for infection", mins: 4, e: 1,
  voice: "Numb skin can't tell you how bad it is. Look at it.",
  callouts: ["Pressure for 10 minutes.","Rinse under running water.","Petroleum jelly and a cover.","Cover it. Burns: cool water, 10 minutes."],
  steps: [
    "Cuts: press firmly with a clean cloth for 10 minutes without peeking. Raise it if you can.",
    "Rinse under running water to get dirt out. Mild soap around it, not in it. Pat dry.",
    "Thin layer of petroleum jelly, then a bandage. Change it daily or when wet or dirty.",
    "Dirty or deep cut and no tetanus shot in 5 years: call your doctor's office.",
    "Burns: cool under cool running water for about 10 minutes. No ice, butter, or toothpaste. Take off rings near it before it swells.",
    "Then petroleum jelly a few times a day and a loose non-stick bandage. Leave blisters alone.",
    "Get seen for: bleeding that won't stop after 10 minutes of pressure, gaping or deep cuts, animal or human bites, burns that are large, deep, white, or charred, or on the face, hands, feet, groin, or a joint.",
    "Watch for infection over the next days: spreading redness, warmth, swelling, pus, red streaks, or fever. Call your doctor.",
  ],
  shortcut: "Pressure, rinse, petroleum jelly, cover. Burns get 10 minutes of cool water first.",
  avoid: ["Don't put ice, butter, or oil on a burn.", "Don't pop burn blisters.", "Don't trust the pain level if the area is numb from MS. Check the skin."],
  sources: [NHSCUT, MLCUT, AADBURN, NHSBURN],
  m: M({ kw: ["cut", "scrape", "graze", "burn", "minor burn", "bleeding", "wound", "bandage", "tetanus", "first aid", "kitchen burn"] })
},
{
  id: "homebites", grp: "home", title: "Fire Ants, Bites, and Stings", short: "Brush them off, cool it, and know the allergy signs", mins: 4, e: 1,
  voice: "Fire ants hold on with their jaws, then sting. Brush, don't rinse.",
  callouts: ["Move away and brush ants off briskly.","Wash and pat dry. Leave the white bumps alone.","Cold pack, wrapped.","Tweezers for stingers and ticks. Swelling or breathing trouble: 911."],
  steps: [
    "Fire ants: rub them off fast with your hand or a cloth. Water won't wash them off.",
    "Cold pack wrapped in a cloth, 10 to 15 minutes, for burning and swelling.",
    "The white pustules that show up the next day are normal. Leave them unpopped and keep them clean; popped ones can get infected.",
    "Anti-itch cream or an antihistamine can help. Ask the pharmacist; drowsy ones stack with nerve pain meds.",
    "Ticks: grab close to the skin with tweezers and pull straight up. Clean the spot and note the date. A rash or fever in the following weeks gets a doctor call.",
    "Call 911 for trouble breathing, swelling of the face, lips, or throat, hives all over, chest pain, slurred speech, nausea with sweating, or feeling faint after a sting.",
    "A big red area that keeps spreading after a couple of days, warmth, pus, or fever: call your doctor.",
  ],
  shortcut: "Brush off, cold pack, don't pop. Breathing trouble or swelling: 911.",
  avoid: ["Don't try to wash fire ants off with a hose.", "Don't pop fire ant pustules.", "Don't wait to see if a throat-swelling reaction gets better. Call 911."],
  sources: [FIREANT, NHSBITE, TICK, ANAPH],
  m: M({ loc: ["home", "out"], kw: ["fire ant", "fire ants", "bug bite", "sting", "bee sting", "wasp", "mosquito", "tick", "chiggers", "spider bite", "insect bite"] })
},
{
  id: "homerash", grp: "home", title: "Itchy Rash, Hives, and Sunburn", short: "Cool it, moisturize, don't scratch, and the rashes that need a call", mins: 4, e: 1,
  voice: "Itch is a liar. Scratching feels great for 3 seconds and costs 3 days.",
  callouts: ["Cool wet cloth, 5 to 10 minutes.","Fragrance-free moisturizer.","Aloe for sunburn. Press, don't scratch.","Hat and shade next time."],
  steps: [
    "Itchy skin and hives: cool wet cloth for 5 to 10 minutes, or a lukewarm oatmeal bath.",
    "Fragrance-free moisturizer right after a shower, while your skin is damp.",
    "Press or tap instead of scratching. Short nails. Loose cotton clothes.",
    "Think back: new soap, detergent, food, plant, or medicine? Stop the new thing if you can, but call before stopping a prescription.",
    "Sunburn: get out of the sun, cool shower, pat dry, then aloe or soy moisturizer on damp skin. Drink extra water. Leave blisters alone.",
    "Call 911 for hives with swelling of the lips, tongue, or throat, or trouble breathing.",
    "Call your doctor today for a rash with fever, blistering or peeling skin, a painful blistery band on one side of your body (possible shingles), a rash after a new medicine, or sunburn with fever, chills, or blisters over a big area.",
  ],
  shortcut: "Cool cloth, fragrance-free moisturizer, press don't scratch.",
  avoid: ["Don't use creams with numbing ingredients on sunburn; they can irritate.", "Don't scratch hives; it spreads them.", "Don't ignore a one-sided painful rash, especially on an immune-affecting MS drug."],
  sources: [AADITCH, NHSITCH, AADSUN],
  m: M({ kw: ["rash", "itchy", "itch", "hives", "sunburn", "eczema", "poison ivy", "shingles", "dry skin", "allergic reaction skin"] })
},
{
  id: "homedizzy", grp: "home", title: "Dizzy or Lightheaded", short: "Sit, sip, stand slow, and the signs that mean 911", mins: 4, e: 1,
  voice: "Dizzy and a cane: sit first, think second.",
  callouts: ["Sit or lie down.","Water and a snack.","Stand in stages, with your cane.","Rails on steps. Weakness or slurred speech: 911."],
  steps: [
    "Dizziness is common and usually not serious. Fluids, standing up fast, heat, low blood sugar, and medicines are common causes. Dizziness is a listed side effect of many nerve pain meds.",
    "Sit or lie down until it passes. Then get up slowly: sit on the edge for a minute, then stand with your cane.",
    "Drink water and eat a small snack.",
    "Cool down if you're warm. Heat makes MS symptoms louder.",
    "Don't drive, climb, or use tools while dizzy.",
    "With MS, spinning (vertigo) can sometimes be a relapse. Spinning lasting more than a day, hearing changes, double vision, or new numbness: call your neurologist.",
    "Call 911 for dizziness with face drooping, weakness on one side, slurred speech, a sudden severe headache, or chest pain. Fainting gets a doctor call today.",
  ],
  shortcut: "Sit down, water, snack, stand slow with the cane.",
  avoid: ["Don't stand up fast after lying down.", "Don't power through dizziness on stairs. Sit on a step."],
  sources: [NHSDIZ, NHSVERT],
  m: M({ kw: ["dizzy", "dizziness", "lightheaded", "vertigo", "room spinning", "faint", "woozy", "off balance"] })
},
{
  id: "homenose", grp: "home", title: "Nosebleed", short: "Lean forward, pinch 10 to 15 minutes, and keep it moist", mins: 3, e: 1,
  voice: "Forward, not back. Back just means you swallow it.",
  callouts: ["Sit, lean forward, pinch the soft part.","Cold pack on the bridge of the nose.","Saline gel once it stops.","Humidifier so it doesn't come back. Over 15 minutes: get seen."],
  steps: [
    "Sit down and lean forward with your mouth open. Not back.",
    "Pinch the soft part of your nose, just above the nostrils, for 10 to 15 minutes. Breathe through your mouth.",
    "An ice pack on the bridge of your nose may help a little.",
    "For the next 24 hours, don't blow or pick your nose, skip hot drinks and alcohol, avoid heavy lifting, and don't lie flat.",
    "Prevent the next one: salt-water gel or spray inside the nose and a humidifier at night. Dry-eye and dry-mouth conditions often mean dry noses too.",
    "Go to the ER if it lasts longer than 10 to 15 minutes of pressure, the bleeding seems heavy, you're swallowing a lot of blood, it started after a head injury, or you feel weak, dizzy, or short of breath.",
    "Frequent nosebleeds, or any nosebleed while on a blood thinner: see your doctor.",
  ],
  shortcut: "Lean forward, pinch the soft part, 10 to 15 minutes.",
  avoid: ["Don't tilt your head back.", "Don't stuff tissue deep into the nose."],
  sources: [NHSNOSE],
  m: M({ kw: ["nosebleed", "nose bleed", "bloody nose", "epistaxis", "dry nose"] })
},
{
  id: "homefatigue", grp: "home", title: "Kinds of Tired: Name It, Then Fix That One", short: "Crash, sleepy, overload, fatigue rest won't fix, and when to see a doctor", mins: 6, e: 1,
  voice: "Tired has flavors. Each one has a different fix, and a couple have names nobody tells you.",
  callouts: ["Set today's energy budget.", "Heat drains batteries: cool down first.", "Check the easy causes: water, food, sleep, meds.", "Planned rest before the crash. Weeks of it: see the doctor."],
  steps: [
    "Ask one question first: does rest fix it? Ordinary tired comes after doing a lot, and food, a sit-down, and a decent night fix it. If rest fixes it, that's the one. Rest is the treatment.",
    "Sleepy: fighting to keep your eyes open. Short or broken sleep piles up. A 20 to 30 minute nap before 3 PM and an earlier, cooler bedtime. Loud snoring, gasping, or choking in your sleep gets a doctor visit.",
    "Payback crash: fine while you do it, wrecked hours or a day or two later. Floor day today, and stop at 70 percent next time. If even small things, like a shower or a phone call, bring a crash that lasts days, that has a name: post-exertional malaise (PEM). It's a core sign of ME/CFS and worth naming to a doctor.",
    "Out of nowhere, and rest doesn't fix it: fatigue that comes from an illness itself, not from what you did. It has names. In MS it's called lassitude: often daily, worse as the day goes on, can hit suddenly, and worse in heat. Sjögren's, lupus, and other autoimmune conditions have their own version. Tell your doctor in those words: \"fatigue that rest doesn't fix.\"",
    "Overloaded: people, noise, light, and masking drain you, and quiet, dim, alone time refills you. For autistic people, months of this can turn into autistic burnout: deep exhaustion, losing skills you had, and less tolerance for noise and light. Cutting demands helps it; pushing harder doesn't.",
    "The easy ones to rule out: heat, hunger, thirst, and medicine. Cool down, eat something small, drink water. New med, new dose, or timing change? Nerve pain meds, muscle relaxers, and drowsy antihistamines cause fatigue. Don't stop anything on your own; call your prescriber.",
    "Down most days for 2 weeks or more, with no interest in things: that can be depression, which is common with long-term illness and treatable. Tell your doctor. Thoughts of not wanting to be here: call or text 988.",
    "Tired for a few weeks with no clear reason, or it's getting in the way of daily life, or it comes with weight loss, heavy thirst, mood changes, or a racing heart: see your doctor. Simple blood tests check for things like anemia, thyroid, and diabetes, and many causes are treatable. On a low-energy check-in, pick the kind of tired, and it shows up in your doctor summary.",
  ],
  shortcut: "Does rest fix it? Yes: rest. No: note when it hits and tell your doctor, \"fatigue that rest doesn't fix.\" The Wiped out check sorts it in a few taps.",
  avoid: ["Don't push through fatigue that rest doesn't fix to prove something. It usually means a longer crash.", "Don't spend a good day all at once.", "Don't let anyone call it laziness."],
  sources: [NHSTIRED, CDCPEM, VAFAT, NMSSFAT, SJOFAT, AUTBURN, NMSSENERGY, L988],
  m: M({ head: ["tired", "cantstart", "overwhelmed"], kw: ["fatigue", "tired", "exhausted", "wiped out", "no energy", "ms fatigue", "lassitude", "drained", "crash", "brain fog", "sleepy", "pem", "post-exertional malaise", "payback", "burnout", "autistic burnout", "rest doesn't help", "kinds of tired", "types of fatigue", "wired"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
