/* Next Move field guides, part 17 (v82): insurance & benefits, low-FODMAP kitchen, autistic & ADHD burnout,
   mobility & access, meds & side effects, plus Woodworking 2 and Concrete 1. Not medical, legal, or financial advice. */
(() => {
// Insurance & benefits
const HCAPP = ["HealthCare.gov: Internal appeals (180 days to file)", "https://www.healthcare.gov/appeal-insurance-company-decision/internal-appeals/"];
const HCEXT = ["HealthCare.gov: External review", "https://www.healthcare.gov/appeal-insurance-company-decision/external-review/"];
const NAIC = ["NAIC: Find your state insurance department", "https://content.naic.org/state-insurance-departments"];
const CMSRED = ["CMS: Original Medicare appeals, first level (120 days)", "https://www.cms.gov/medicare/appeals-grievances/fee-for-service/first-level-appeal-redetermination-medicare-contractor"];
const PAF = ["Patient Advocate Foundation (merged with PAN Foundation in 2026): Copay and premium grants", "https://www.panfoundation.org/financial-assistance-from-the-pan-foundation/"];
const NMSSFIN = ["National MS Society: Finding financial help", "https://www.nationalmssociety.org/resources/get-support/find-doctors-and-resources/financial-assistance-guide"];
const KFFACC = ["KFF: Copay adjustment programs and what they mean for you", "https://www.kff.org/health-costs/copay-adjustment-programs-what-are-they-and-what-do-they-mean-for-consumers/"];
const MCD = ["Medicare.gov: Drug coverage costs ($2,100 out-of-pocket cap in 2026)", "https://www.medicare.gov/health-drug-plans/part-d/basics/costs"];
const CRSB = ["Congressional Research Service: Medicare Part B drugs (20% coinsurance)", "https://www.congress.gov/crs-product/IF13237"];
const MSP = ["Medicare.gov: Save money on your Medicare costs (Savings Programs and Extra Help)", "https://www.medicare.gov/publications/12132-save-money-on-your-medicare-costs.pdf"];
const SHIP = ["SHIP: Free Medicare counseling in every state, 1-877-839-2675", "https://www.shiphelp.org/"];
const CRS24 = ["Congressional Research Service: SSDI and the 24-month Medicare wait", "https://www.congress.gov/crs-product/RS22195"];
const SGA = ["SSA Red Book: What's new in 2026 ($1,690 a month SGA)", "https://www.ssa.gov/redbook/newfor2026.htm"];
const SSA1109 = ["SSA: Neurological listings, 11.09 Multiple sclerosis", "https://www.ssa.gov/disability/professionals/bluebook/11.00-Neurological-Adult.htm"];
const SSARECON = ["SSA: Request reconsideration (60 days)", "https://www.ssa.gov/apply/appeal-decision-we-made/request-reconsideration"];
// Low-FODMAP
const MON3 = ["Monash FODMAP: The 3 steps of the FODMAP diet", "https://monashfodmap.com/blog/3-phases-low-fodmap-diet/"];
const MONSTART = ["Monash FODMAP: Starting the low FODMAP diet (2 to 6 weeks)", "https://www.monashfodmap.com/ibs-central/i-have-ibs/starting-the-low-fodmap-diet/"];
const MONOUT = ["Monash FODMAP: Eating out tips and tricks", "https://www.monashfodmap.com/blog/eating-out-tips-and-tricks/"];
const MLFOD = ["MedlinePlus: Low FODMAP diet (food lists)", "https://medlineplus.gov/ency/patientinstructions/000984.htm"];
const NIDIBS = ["NIDDK: IBS symptoms and causes", "https://www.niddk.nih.gov/health-information/digestive-diseases/irritable-bowel-syndrome/symptoms-causes"];
// Autistic & ADHD
const RAY = ["Raymaker et al. 2020: Defining autistic burnout (Autism in Adulthood)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7313636/"];
const NASB = ["National Autistic Society: Understanding autistic burnout", "https://www.autism.org.uk/learn/knowledge-hub/professional-practice/autistic-burnout"];
const NASF = ["National Autistic Society: Autistic fatigue, a guide for autistic adults", "https://www.autism.org.uk/advice-and-guidance/mental-health/autistic-fatigue/autistic-adults"];
const MELT = ["Ambitious about Autism: Meltdowns and shutdowns", "https://www.ambitiousaboutautism.org.uk/understanding-autism/behaviour/meltdowns-and-shutdowns"];
const BURNPOST = ["Mantzalas et al.: What is autistic burnout? Prevention and recovery", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8992925/"];
const BURNREC = ["Beyond exhaustion: masking and gentle re-engagement in autistic burnout", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13187221/"];
// Mobility & access
const MAYOCANE = ["Mayo Clinic: Tips for choosing and using canes", "https://www.mayoclinic.org/healthy-lifestyle/healthy-aging/in-depth/canes/art-20548206"];
const MAYOWALK = ["Mayo Clinic: Tips for choosing and using walkers", "https://www.mayoclinic.org/healthy-lifestyle/healthy-aging/in-depth/walker/art-20546805"];
const NMSSMOB = ["National MS Society: Taking the next step, mobility devices", "https://www.nationalmssociety.org/news-and-magazine/momentum-magazine/living-well/taking-the-next-step"];
const VAWALK = ["VA / National MS Society: Walking difficulties and mobility aids", "https://www.va.gov/MS/RESOURCES/Brochures/NMSS_flyer_walking.pdf"];
const MCWALK = ["Medicare.gov: Walkers, including rollators (Part B, 20%)", "https://www.medicare.gov/coverage/walkers"];
const DMV = ["USA.gov: Find your state motor vehicle office", "https://www.usa.gov/state-motor-vehicle-services"];
const ADAPK = ["ADA.gov: Accessible parking", "https://www.ada.gov/topics/parking/"];
const NIAROOM = ["National Institute on Aging: Preventing falls at home, room by room", "https://www.nia.nih.gov/health/falls-and-falls-prevention/preventing-falls-home-room-room"];
const STEADI = ["CDC STEADI: Check for Safety, home fall checklist (PDF)", "https://www.cdc.gov/steadi/pdf/STEADI-Brochure-CheckForSafety-508.pdf"];
const STEADI4 = ["CDC STEADI: What you can do to prevent falls (PDF)", "https://www.cdc.gov/steadi/pdf/STEADI-Brochure-WhatYouCanDo-508.pdf"];
const ABLE = ["AbleGamers: Resources for players with disabilities", "https://ablegamers.org/resources-for-people-with-disabilities/"];
const REMAP = ["GameAccess: How to remap controllers on console", "https://gameaccess.info/how-to-remap-controllers-on-console-video/"];
const HOPEYE = ["Johns Hopkins Sjogren's Center: Managing dry eye", "https://www.hopkinssjogrens.org/disease-information/treatment/management-of-dry-eye/"];
// Meds
const MLPREG = ["MedlinePlus: Pregabalin", "https://www.medlineplus.gov/druginfo/meds/a605045.html"];
const FDAGABA = ["FDA 2019: Gabapentin and pregabalin, serious breathing problems with opioids", "https://www.fda.gov/safety/medical-product-safety-information/neurontin-gralise-horizant-gabapentin-and-lyrica-lyrica-cr-pregabalin-drug-safety-communication"];
const CCGLP = ["Cleveland Clinic: How to manage GLP-1 digestive side effects", "https://health.clevelandclinic.org/how-to-manage-glp-1-side-effects"];
const FDACOMP = ["FDA: Concerns with unapproved and compounded GLP-1 drugs", "https://www.fda.gov/drugs/drug-alerts-and-statements/fdas-concerns-unapproved-glp-1-drugs-used-weight-loss"];
const SJTIPS = ["Sjogren's Foundation: Simple solutions for dry mouth (PDF)", "https://sjogrens.org/sites/default/files/inline-files/Dry%20Mouth%20Patient%20Education%20Sheet.pdf"];
const SJEYE = ["Sjogren's Foundation: Dry eye and Sjogren's", "https://sjogrens.org/understanding-sjogrens/how-sjogrens-disease-affects-the-body/ocular-eye-health-dry-eye-and-sjogrens"];
const NIDCR = ["NIDCR: Dry mouth", "https://www.nidcr.nih.gov/health-info/dry-mouth"];
const MEDWATCH = ["FDA MedWatch: Report a side effect", "https://www.fda.gov/safety/medwatch-fda-safety-information-and-adverse-event-reporting-program"];
// Make
const OSHA = ["OSHA: Hand and power tools", "https://www.osha.gov/hand-power-tools"];
const CEDAR = ["The Backyard Style: DIY cedar planter boxes from fence pickets", "https://thebackyardstyle.com/diy-cedar-planter-boxes/"];
const SPRUCEST = ["The Spruce: How to make garden stepping stones", "https://www.thespruce.com/how-to-make-garden-stepping-stones-2132016"];
const LOWESST = ["Lowe's: Concrete stepping stones (eye protection, respirator, gloves)", "https://www.lowes.com/n/how-to/textured-concrete-stepping-stones"];

const MED = "Not medical advice. Your doctor or pharmacist knows your full list.";
const P = (o) => ({ kw: o.kw || [] });

window.GUIDES = window.GUIDES || [];
window.GUIDES.push(
/* ---------- Insurance & benefits ---------- */
{
  id: "papdeny", grp: "paper", title: "Insurance Said No: Appeal It", short: "Denied claim or med? You have 180 days", mins: 30, e: 2,
  voice: "A denial is an opening offer. A lot of them get flipped by someone who simply asked in writing.",
  callouts: ["The denial letter: find the exact reason.", "Doctor's letter of medical necessity.", "Calendar: 180-day deadline.", "Call log: date, name, reference number."],
  steps: [
    "Read the denial letter for three things: the exact reason, the deadline, and who regulates your plan. Keep the envelope.",
    "Ask the plan, in writing, for your claim file and the medical criteria they used. You're allowed to see it.",
    "Call your doctor's office. Ask for a letter of medical necessity and a peer-to-peer review, where your doctor talks to their doctor. These two fix a lot of denials.",
    "File the internal appeal within 180 days of the notice. Short is fine: what was denied, why it's needed, what's attached.",
    "Urgent? Say so. Urgent appeals move in days, and you can ask for an outside review at the same time.",
    "Still no? Ask for an external review by an independent reviewer. The denial letter says how. Their decision binds the plan.",
    "Plan regulated by your state? Your state insurance department can help or take a complaint. Employer self-funded plans and Medicare have their own routes; the letter says which.",
    "Original Medicare: you have 120 days to ask for a redetermination. Medicare Advantage and drug plans use their own appeal forms.",
    "Not legal advice. Rules of thumb that work."
  ],
  shortcut: "Get the reason, get a doctor's letter, file within 180 days, then ask for outside review.",
  cheese: "Every call: write the date, the person's name, and a reference number. Saying 'per my call on the 3rd with Dana, ref 4471' changes the tone fast.",
  avoid: ["Don't just pay it and give up. A lot of denials are paperwork errors.", "Don't miss the deadline. Put it on the calendar today.", "Don't send your only copy of anything."],
  sources: [HCAPP, HCEXT, NAIC, CMSRED],
  m: P({ kw: ["denied", "denial", "claim denied", "appeal", "insurance appeal", "insurance said no", "not covered", "coverage denied", "medical necessity", "peer to peer", "external review"] })
},
{
  id: "pappa", grp: "paper", title: "Prior Authorization Without the Runaround", short: "Get the approval, then don't let it lapse", mins: 15, e: 1,
  voice: "Prior auth is a permission slip your doctor fills out and you end up chasing. Here's how to chase less.",
  callouts: ["Ask who at the office handles prior auths.", "Write down the reference number.", "Check status in 3 to 5 business days.", "Renewal date on the calendar, 30 days early."],
  steps: [
    "When a new med, scan, or infusion is ordered, ask: does this need prior authorization? Who in your office handles it?",
    "Get the submission date and a reference number. Write them in the task notes.",
    "Wait 3 to 5 business days, then check status with the office or the plan. No news is not good news. It's usually a missing form.",
    "Approved? Ask how long it lasts. Many are good for 6 or 12 months. Put a reminder 30 days before it ends so refills don't stall.",
    "Asked to try a cheaper drug first (step therapy)? If you've already tried it or it's unsafe for you, your doctor can request an exception.",
    "Denied? It's an appeal now. Open the 'Insurance Said No' guide.",
    "Some states have gold-card laws: doctors with a strong approval record can skip prior auth for some services. They usually cover only state-regulated plans. Your state insurance department knows if yours has one."
  ],
  shortcut: "Who handles it, reference number, check in 3 to 5 days, renewal reminder 30 days early.",
  cheese: "Add a repeating task: 'Prior auth renewal for [med]' 30 days before it ends. It's the most common reason infusions get bumped.",
  avoid: ["Don't assume the pharmacy or office will tell you it lapsed.", "Don't start a pricey treatment before approval unless you're OK with the bill."],
  sources: [HCAPP, NAIC],
  m: P({ kw: ["prior auth", "prior authorization", "preauthorization", "pre-auth", "preauth", "authorization", "step therapy", "infusion approval", "refill denied"] })
},
{
  id: "papmeds", grp: "paper", title: "Pay Less for Specialty Meds and Infusions", short: "Copay cards, foundations, and caps", mins: 20, e: 2,
  voice: "The sticker price is fiction. The question is who else can pay part of it.",
  callouts: ["Maker's copay program (commercial insurance).", "Foundation grants (Medicare OK).", "Ask: does help count toward my deductible?", "Infusion center financial counselor."],
  steps: [
    "Commercial or job insurance: check the drug maker's copay program. Search the drug name plus 'copay program'. Most can't be used with Medicare or Medicaid.",
    "Medicare: look at charity foundations instead. Patient Advocate Foundation (which merged with PAN in 2026) has disease funds that open and close. Call 866-512-3861 or check its site. The National MS Society also lists financial help.",
    "Ask your plan one question: does copay assistance count toward my deductible and out-of-pocket max? If not (a copay accumulator), the card runs out midyear and the full bill lands on you.",
    "Medicare drug plans cap out-of-pocket drug costs at $2,100 for 2026.",
    "Infusions in a clinic usually fall under Medicare Part B: 20% after the deductible, with no yearly cap in Original Medicare. A Medigap plan or the infusion center's financial counselor can close that gap.",
    "Ask where the infusion happens. Hospital outpatient and stand-alone infusion centers can bill very differently for the same drug.",
    "Low income? Extra Help and Medicare Savings Programs cut drug and premium costs. See the Medicare guide.",
    "Rules of thumb, not financial advice."
  ],
  shortcut: "Job insurance: maker's copay card. Medicare: foundations. Ask if help counts toward your max.",
  cheese: "Foundation funds open and close. Ask to be on the wait list, and set a monthly reminder to check.",
  avoid: ["Don't skip doses to stretch a bill. Call the office first; they field this every day.", "Don't pay a company to sign you up for free programs."],
  sources: [PAF, NMSSFIN, KFFACC, MCD, CRSB],
  m: P({ kw: ["copay", "co-pay", "copay card", "specialty drug", "infusion cost", "tysabri", "drug cost", "expensive medication", "can't afford meds", "patient assistance", "foundation grant", "copay accumulator"] })
},
{
  id: "papmcare", grp: "paper", title: "Medicare in Plain English", short: "A, B, C, D, and free help", mins: 10, e: 1,
  voice: "Medicare is alphabet soup with a deadline. Learn four letters and one phone number.",
  callouts: ["Part A: hospital.", "Part B: doctors, infusions, equipment.", "Part D: pharmacy drugs.", "SHIP: free counseling, 1-877-839-2675."],
  steps: [
    "Part A covers hospital stays. Part B covers doctors, outpatient care, clinic infusions, and equipment like walkers.",
    "Part D covers drugs from the pharmacy. Part C (Medicare Advantage) is a private plan that bundles A, B, and usually D, often with networks and prior auths.",
    "Original Medicare plus a Medigap plan costs more each month but means fewer surprise bills and no networks. Advantage costs less up front and more when you're sick. Pick based on how much care you use.",
    "On SSDI? Medicare starts on its own after 24 months of disability benefits.",
    "Change plans each fall during open enrollment, Oct 15 to Dec 7. Check that your doctors, infusion center, and drugs are covered before you switch.",
    "Tight budget? Medicare Savings Programs can pay your Part B premium, and that automatically gets you Extra Help with drug costs.",
    "SHIP gives free, unbiased Medicare counseling in every state: 1-877-839-2675 connects you to yours. No sales pitch. 1-800-MEDICARE also helps."
  ],
  shortcut: "A hospital, B doctors and infusions, D drugs, C bundles them. Call SHIP before you switch.",
  cheese: "Every October, add a task: 'Check my drug list against next year's plan.' Plans change formularies yearly.",
  avoid: ["Don't pick a plan from a TV ad or a cold call.", "Don't switch to Advantage without checking your infusion center and neurologist are in network."],
  sources: [SHIP, MSP, MCD, CRS24],
  m: P({ kw: ["medicare", "part b", "part d", "medicare advantage", "medigap", "open enrollment", "extra help", "medicare savings", "ship", "hicap", "supplement plan"] })
},
{
  id: "papssdi", grp: "paper", title: "Applying for SSDI", short: "Disability benefits: apply, wait, appeal", mins: 30, e: 3,
  voice: "SSDI is a paperwork marathon. Most of winning is showing up with your records and not quitting at the first no.",
  callouts: ["Apply online or call 1-800-772-1213.", "Records: neurologist notes, MRIs, function.", "A daily-life log: what you can't do.", "60 days to appeal."],
  steps: [
    "SSDI is for people who worked and paid Social Security taxes and can't keep up substantial work. In 2026 that's earning over $1,690 a month.",
    "Apply at ssa.gov or call 1-800-772-1213. Have your doctors, dates, meds, and work history ready.",
    "Records win cases. Gather neurologist notes, MRI reports, therapy notes, and anything that shows what you can't do, not just the diagnosis.",
    "Social Security has an MS listing (11.09), but most claims are decided on function: walking, hands, fatigue, thinking. Describe a bad day, not your best day.",
    "There's a 5-month waiting period before benefits start, and Medicare follows after 24 months of benefits.",
    "Denied? Common. Ask for reconsideration within 60 days, then a hearing with a judge if needed.",
    "A disability lawyer or advocate's fee is capped by law and usually comes out of back pay only if you win.",
    "Not legal advice."
  ],
  shortcut: "Apply, send function records, describe bad days, appeal within 60 days.",
  cheese: "Keep a one-line daily note for a month: 'Couldn't stand to cook. Napped 3 hours. Dropped a cup.' That's evidence.",
  avoid: ["Don't downplay. 'I'm fine' on a form costs claims.", "Don't miss the 60-day appeal window. Starting over costs months."],
  sources: [SGA, SSA1109, SSARECON, CRS24],
  m: P({ kw: ["ssdi", "disability benefits", "social security disability", "apply for disability", "disability claim", "disability denied", "can't work"] })
},
/* ---------- Low-FODMAP kitchen ---------- */
{
  id: "fodstart", grp: "fod", title: "Low-FODMAP: Start Here", short: "Three steps, and it's not forever", mins: 5, e: 1,
  voice: "Low-FODMAP is a test, not a life sentence. Cut back, then find out which foods actually bother you.",
  callouts: ["Step 1: swap high for low, 2 to 6 weeks.", "Step 2: test one group at a time.", "Step 3: eat as wide as you can.", "Symptom notes, every day."],
  steps: [
    "FODMAPs are carbs some guts handle badly: they ferment and pull in water, which means gas, bloating, pain, and bathroom trouble.",
    "Step 1: swap high-FODMAP foods for low ones for 2 to 6 weeks. Not a fast. Just swaps.",
    "Step 2: if you feel better, bring foods back one group at a time over a few days each, and note what happens.",
    "Step 3: keep only the triggers out and eat everything else. A wider diet is better for your gut long term.",
    "Portion matters. Some foods are fine in a small serving and a problem in a big one.",
    "The Monash University FODMAP app uses a traffic light for thousands of foods. It's the reference most dietitians use.",
    "A dietitian makes this a lot easier. Ask your doctor for a referral.",
    "Red flags aren't a diet problem: blood, weight loss without trying, fever, or symptoms that wake you up. See the 'Is It My IBS' guide.",
    "Not medical advice."
  ],
  shortcut: "Swap for 2 to 6 weeks, test one group at a time, keep only the triggers out.",
  cheese: "Start on a calm week. Holidays and flares make the test useless.",
  avoid: ["Don't stay on step 1 for months.", "Don't cut whole food groups without a plan. Protein and fiber still matter."],
  sources: [MON3, MONSTART, MLFOD],
  m: P({ kw: ["fodmap", "low fodmap", "ibs diet", "ibs food", "bloating", "elimination diet"] })
},
{
  id: "fodswap", grp: "fod", title: "Swap List and Grocery Run", short: "The swaps that do the heavy lifting", mins: 10, e: 1,
  voice: "Garlic and onion are in everything. Learn their stand-ins and half the battle's over.",
  callouts: ["Garlic-infused oil.", "Green onion tops and chives.", "Lactose-free milk, hard cheese.", "Rice, oats, potatoes."],
  steps: [
    "Garlic: use garlic-infused oil. The problem carbs don't dissolve into oil, so you get the flavor without the trouble.",
    "Onion: use the green tops of scallions and chives. Skip onion and garlic powder in rubs and seasoning mixes. Read labels.",
    "Milk: lactose-free milk and yogurt. Hard cheeses like cheddar and parmesan are usually fine.",
    "Grains: rice, oats, potatoes, quinoa, corn tortillas, gluten-free pasta. Wheat bread in big portions is a common trigger.",
    "Protein: plain meat, fish, eggs, firm tofu. Watch marinades and sausages.",
    "Veg that's usually fine: carrots, zucchini, bell pepper, spinach, cucumber, tomato, green beans, lettuce.",
    "Fruit that's usually fine: strawberries, oranges, grapes, kiwi, firm bananas. Apples, pears, mango, and watermelon are common triggers.",
    "Sweet: maple syrup over honey or agave. Skip sugar alcohols like sorbitol and xylitol.",
    "Not medical advice. Check portions in the Monash app."
  ],
  shortcut: "Garlic oil, scallion tops, lactose-free milk, rice or potatoes, plain protein.",
  cheese: "Make one 'safe seasoning' jar: salt, pepper, paprika, cumin, oregano, no garlic or onion powder. Use it on everything.",
  avoid: ["Don't trust 'natural flavors' or 'spices' blindly. Often garlic and onion.", "Don't make your own garlic-in-oil and store it. Buy it. Homemade can grow botulism."],
  sources: [MLFOD, MONSTART, MON3],
  m: P({ kw: ["fodmap swap", "fodmap grocery", "fodmap list", "safe foods", "ibs grocery"] })
},
{
  id: "fodmeals", grp: "fod", title: "10 Easy Low-FODMAP Meals", short: "Low-energy, low-trouble dinners", mins: 30, e: 1,
  voice: "Ten meals you can make tired. None of them need a recipe card.",
  callouts: ["Sheet pan: salmon, potatoes, zucchini.", "Rice bowl with garlic oil.", "Eggs, spinach, cheddar.", "Safe seasoning jar."],
  steps: [
    "Scrambled eggs with spinach and cheddar, plus a potato or gluten-free toast.",
    "Rice bowl: chicken, carrots, cucumber, a spoon of garlic-infused oil, soy sauce, sesame.",
    "Oatmeal with strawberries, a few walnuts, and maple syrup.",
    "Baked potato with cheddar, chives, and leftover meat.",
    "Corn tortilla tacos: ground beef with your safe seasoning jar, lettuce, tomato, cheddar.",
    "Fried rice: day-old rice, eggs, carrots, scallion tops, garlic oil.",
    "Gluten-free pasta with canned tomatoes, garlic oil, basil, parmesan.",
    "Sheet pan: salmon or chicken thighs, potatoes, zucchini, olive oil, 400F for about 25 minutes.",
    "Chicken and rice soup with carrots and garlic oil instead of onion.",
    "Snack plate: cheddar, rice crackers, grapes, cucumber, peanut butter."
  ],
  shortcut: "Protein plus rice or potato plus a safe veg plus garlic oil.",
  cheese: "Cook the sheet pan once, eat it twice. Leftovers become a rice bowl the next day.",
  avoid: ["Don't use store broth without checking for onion and garlic. Look for low-FODMAP labels.", "Don't overdo portions on a test week."],
  sources: [MLFOD, MONSTART],
  m: P({ kw: ["fodmap meals", "fodmap dinner", "ibs meals", "what to eat ibs", "fodmap recipes"] })
},
{
  id: "fodout", grp: "fod", title: "Eating Out Low-FODMAP", short: "BBQ, Tex-Mex, and asking without a speech", mins: 5, e: 1,
  voice: "You don't have to explain your gut to a server. Just know your top two triggers and ask plainly.",
  callouts: ["Check the menu online first.", "Ask: no garlic or onion.", "Sauce on the side.", "Plain protein plus rice or potato."],
  steps: [
    "Look at the menu online before you go. Pick two safe-ish options so you're not deciding hungry.",
    "Know your worst triggers and ask for those left out: 'No garlic or onion, please. It's a food intolerance.'",
    "Sauces, dressings, and gravies on the side. They're where the garlic and onion hide.",
    "Safest default: grilled meat or fish, rice or a plain potato, a simple salad with oil and vinegar.",
    "BBQ: rubs often contain garlic and onion. Ask for a plainer cut, skip the sauce, and watch beans and slaw.",
    "Tex-Mex: corn tortillas, grilled meat, rice, lettuce, cheese. Beans, onion, and salsa are the risks.",
    "Portion control works: half to-go from the start.",
    "One slip isn't a disaster. Note what happened and move on."
  ],
  shortcut: "Plan ahead, ask for no garlic or onion, sauce on the side, plain protein plus rice or potato.",
  cheese: "Save a note on your phone with your 'ask' line so you don't have to think of it at the table.",
  avoid: ["Don't skip eating all day to 'save up'. You'll overdo it.", "Don't feel bad asking. Kitchens handle requests all night."],
  sources: [MONOUT, MLFOD],
  m: P({ kw: ["eating out", "fodmap restaurant", "ibs restaurant"] })
},
{
  id: "fodflare", grp: "fod", title: "IBS Flare Day: What to Eat", short: "Small, plain, warm, and patient", mins: 5, e: 1,
  voice: "A flare day isn't the day to fix your diet. It's the day to be boring and kind to your gut.",
  callouts: ["Small, plain meals.", "Warm drinks, sipped.", "Heat pad on the belly.", "Note what came before."],
  steps: [
    "Eat small and plain: rice, eggs, plain chicken, oatmeal, a banana if it's firm, toast you know is OK.",
    "Sip water and warm drinks through the day. Big gulps and fizzy drinks add bloating.",
    "Go easy on fat, spice, and coffee until it settles.",
    "A heating pad on the belly helps a lot of people with cramping.",
    "Rest counts. Stress and poor sleep make guts louder. Lie down if you can.",
    "Write a quick note: what you ate in the last 24 hours, sleep, stress. Patterns show up after a few flares.",
    "Call your doctor if it's not your usual pattern: blood, fever, weight loss, vomiting, pain that keeps getting worse, or symptoms that wake you up.",
    "Not medical advice."
  ],
  shortcut: "Small and plain, warm sips, heating pad, rest, write it down.",
  cheese: "Keep a 'flare shelf': rice, oats, plain crackers, broth without onion. No thinking needed.",
  avoid: ["Don't skip eating entirely. An empty gut can cramp too.", "Don't try new foods on a flare day."],
  sources: [NIDIBS, MLFOD],
  m: P({ kw: ["ibs flare", "stomach cramps", "upset stomach", "gut flare"] })
},
/* ---------- Autistic & ADHD ---------- */
{
  id: "ndburn", grp: "nd", title: "Autistic Burnout: Spot It Early", short: "Exhausted, losing skills, everything's too loud", mins: 5, e: 1,
  voice: "Burnout isn't laziness and it isn't only sadness. It's a battery that's been overdrawn for months.",
  callouts: ["Exhaustion that sleep doesn't fix.", "Skills slipping: words, plans, chores.", "Sound and light hurt more.", "Shutdowns more often."],
  steps: [
    "Researchers describe autistic burnout as long-lasting exhaustion, loss of skills, and lower tolerance for sensory input, often lasting months.",
    "Early signs: talking takes more effort, routines fall apart, plans you'd normally manage feel impossible, and noise or light starts to hurt.",
    "More meltdowns or shutdowns, more time needed alone, and stimming more are common.",
    "Usual causes: masking for long stretches, big changes, too many demands, and not enough recovery time.",
    "It overlaps with depression and with MS fatigue. They can happen together. If you're thinking about not being here, call or text 988.",
    "Catch it early and you can turn it around faster. Cut demands at the first signs, not after the crash.",
    "Tell one person what you're seeing. Burnout is easier to spot from the outside."
  ],
  shortcut: "Exhausted, skills slipping, senses louder: cut demands now, not later.",
  cheese: "Pick three early-warning signs that are yours, like 'stop answering texts' or 'eat the same thing daily.' Write them here and share them with someone you trust.",
  avoid: ["Don't push harder to 'get through it.' That's how it gets longer.", "Don't call it a character flaw. It's load versus capacity."],
  sources: [RAY, NASB, NASF],
  m: P({ kw: ["burnout", "autistic burnout", "burned out", "burnt out", "losing skills", "audhd", "autism"] })
},
{
  id: "ndshut", grp: "nd", title: "Meltdown or Shutdown: What Helps", short: "Fewer words, less input, more space", mins: 3, e: 1,
  voice: "Neither one is a choice. It's an overload response. The fix is less, not more.",
  callouts: ["Dim the lights, cut the noise.", "Headphones or earplugs.", "Water and a snack, after.", "No questions until later."],
  steps: [
    "A meltdown is overload going outward: crying, yelling, pacing. A shutdown goes inward: going quiet, freezing, losing words.",
    "Both are involuntary. They aren't tantrums or attention-seeking.",
    "During: get to a quieter, dimmer place. Headphones or earplugs. Stim if it helps.",
    "Fewer words from everyone. Yes-or-no questions only, or none at all.",
    "After: water, a snack, rest. Talking it over can wait until tomorrow.",
    "Write an 'after plan' on a good day: what helps, what doesn't, and what you want others to do. Share it with the people around you.",
    "If anyone's in danger, safety first. Call for help if needed."
  ],
  shortcut: "Less input, fewer words, space. Water and rest after. Talk tomorrow.",
  cheese: "A text you can send with one tap: 'Overloaded. Not mad at you. Need quiet for an hour.' Save it as a favorite.",
  avoid: ["Don't ask 'what's wrong?' over and over.", "Don't touch without asking.", "Don't make a plan mid-meltdown."],
  sources: [MELT, NASF],
  m: P({ kw: ["meltdown", "shutdown", "overload", "sensory overload", "can't talk", "nonverbal"] })
},
{
  id: "ndrecover", grp: "nd", title: "Burnout Recovery Weeks", short: "Drop demands, then come back slowly", mins: 5, e: 1,
  voice: "Recovery is mostly subtraction. Fewer demands, less input, more of what refills you.",
  callouts: ["Cut the list to the floor.", "Sensory breaks: dark, quiet, soft.", "Special interests on purpose.", "Low-demand company."],
  steps: [
    "Cut demands to the floor: meds, food, water, sleep. Everything else waits or gets handed off.",
    "Use the Low-Battery Day guide and 'Done for now' on Today. They're built for this.",
    "Reduce input: dim lights, headphones, fewer outings, fewer calls.",
    "Spend time on your special interests on purpose. They recharge you. That's not wasted time.",
    "Stim more, not less.",
    "Autistic adults describe 'gentle re-engagement': being around people without demands, like a movie with your partner or a quiet coffee with a friend, before full social plans.",
    "Add things back one at a time. If signs return, step back again.",
    "Recovery can take weeks to months. If it's not lifting or you're feeling hopeless, talk to a doctor or therapist. Crisis line: 988."
  ],
  shortcut: "Floor-level demands, low input, special interests, low-demand company, add back slowly.",
  cheese: "Make a 'recharge menu' of 5 things that refill you. When you can't think of what to do, pick from it.",
  avoid: ["Don't jump back to full speed the first good day.", "Don't fill recovery time with 'catching up'."],
  sources: [BURNREC, BURNPOST, NASF],
  m: P({ kw: ["burnout recovery", "rest week", "special interest", "low demand"] })
},
{
  id: "ndexplain", grp: "nd", title: "Explain It Without a Lecture", short: "Short scripts for family, friends, and work", mins: 5, e: 1,
  voice: "You don't owe anyone a TED talk. One sentence and one request usually does it.",
  callouts: ["One sentence: what's happening.", "One sentence: what you need.", "Saved texts, ready to send.", "A card for longer talks."],
  steps: [
    "Formula: what's happening, that it's not about them, and what you need. Three short pieces.",
    "Family: 'My brain's out of battery. I'm not upset with you. I need quiet tonight.'",
    "Friends: 'I want to come, but I can only do an hour. Can we do the coffee place instead of the bar?'",
    "Work or appointments: 'I process better in writing. Can you email me the steps?'",
    "Masking burnout: 'I've been holding it together all week. I need a weekend with no plans.'",
    "Ask for one specific thing: text instead of call, a heads-up before plans change, lights down.",
    "Have a longer talk on a good day, not mid-overload."
  ],
  shortcut: "What's happening, not about you, what I need. Done.",
  cheese: "Save 3 scripts as phone text shortcuts so you don't have to come up with words when words are hard.",
  avoid: ["Don't apologize for having needs.", "Don't explain at length mid-shutdown."],
  sources: [NASF, MELT],
  m: P({ kw: ["explain autism", "explain adhd", "tell family", "how to explain", "need space"] })
},
{
  id: "ndmask", grp: "nd", title: "Masking Budget", short: "Spend it on purpose, recover after", mins: 5, e: 1,
  voice: "Masking costs energy, like a heavy backpack. You get to choose when to carry it.",
  callouts: ["Mark the high-mask events.", "Plan the recovery after.", "Safe people: unmask fully.", "Exit plan in your pocket."],
  steps: [
    "Masking means hiding or copying behavior to fit in: forcing eye contact, scripting, holding still. It works, but it drains you.",
    "Research links long stretches of masking with burnout.",
    "Look at your week. Mark the high-mask events: appointments, family gatherings, calls.",
    "After each one, schedule recovery: quiet time, a nap, no plans.",
    "Find places to unmask fully, like home, with your partner, or with friends who get it. Stim, skip small talk, wear the comfy clothes.",
    "Partial unmasking counts too: sunglasses, headphones, a fidget, sitting near the exit.",
    "No more than one or two high-mask events a day."
  ],
  shortcut: "Count masking as spending energy. Plan recovery after every big spend.",
  cheese: "Add a 30-minute 'decompress' task right after appointments. The app ranks it, so it actually happens.",
  avoid: ["Don't stack three social things in one day.", "Don't spend the recovery time doing chores."],
  sources: [BURNREC, RAY, NASB],
  m: P({ kw: ["masking", "social energy", "people tired", "after socializing"] })
},
/* ---------- Mobility & access ---------- */
{
  id: "acccane", grp: "access", title: "Cane, Rollator, or Wheels?", short: "When to step up, and why it isn't giving up", mins: 5, e: 1,
  voice: "The right aid gives you more of your day, not less. Pick by the trip, not your pride.",
  callouts: ["Cane at wrist-crease height.", "Rollator with a seat and brakes.", "Scooter or wheelchair for long trips.", "PT fitting."],
  steps: [
    "Cane fit: arm hanging down, the handle meets the crease of your wrist. Hold it in the hand opposite your weaker leg and move it with that leg.",
    "Stairs: rail in your free hand. Up with the good leg, down with the bad.",
    "Signs a cane isn't enough: grabbing furniture and walls, near-falls, both legs weak, or needing to stop and rest a lot.",
    "Rollator: four wheels, hand brakes, and a seat for rest stops. Lock the brakes before you sit. Set handles at wrist height.",
    "Scooter or wheelchair for long distances: the store, the zoo, the airport. Saving energy for what matters is the point.",
    "Lots of people use more than one: cane at home, rollator for errands, a store scooter for big trips.",
    "Ask for a physical therapy evaluation. They fit it right and teach you to use it.",
    "Medicare Part B covers walkers and rollators with a prescription, at 20% after the deductible."
  ],
  shortcut: "Cane at wrist height, opposite hand. Grabbing walls? Rollator. Long trips? Wheels.",
  cheese: "Try a store's scooter on a big shopping trip once. If you finish with energy left, that's your answer.",
  avoid: ["Don't sit on a rollator without the brakes locked.", "Don't use a cane that's too short. You'll lean and it'll throw off your balance."],
  sources: [MAYOCANE, MAYOWALK, NMSSMOB, VAWALK, MCWALK],
  m: P({ kw: ["rollator", "wheelchair", "scooter", "mobility aid", "walking aid"] })
},
{
  id: "accplac", grp: "access", title: "Disabled Parking Placard", short: "A form, a provider's signature, your state's DMV", mins: 20, e: 1,
  voice: "Usually cheap or free and good for years. The hard part is the form, and that's often one page.",
  callouts: ["Your state's placard form.", "Provider signs the disability part.", "Submit to the DMV or county office.", "Permanent and temporary types."],
  steps: [
    "Find your state's motor vehicle office (USA.gov lists them all) and search \"disabled parking placard.\"",
    "Download the application. Most states have one short form.",
    "Have your doctor or other licensed provider fill out the medical part. Some states accept a prescription or need a notary; the form says.",
    "Submit it with your ID where the form says: DMV, county tax or license office, or by mail.",
    "Most states offer a permanent placard (renewed every few years, often free) and a temporary one for short-term conditions.",
    "Ask about disability license plates too.",
    "Hang it only when parked, and only for trips with you in the car. Placards are generally honored when you travel to other states."
  ],
  shortcut: "Your state's form, a provider's signature, back to the DMV.",
  cheese: "Bring the form to your next doctor visit and ask them to sign it then. One less trip.",
  avoid: ["Don't drive with it hanging from the mirror.", "Don't let others use it without you. Fines are steep."],
  sources: [DMV, ADAPK],
  m: P({ kw: ["placard", "handicap placard", "disabled parking", "handicap parking", "parking permit", "disability plate", "handicap tag"] })
},
{
  id: "accbath", grp: "access", title: "Bathroom Setup That Prevents Falls", short: "Grab bars, a seat, and a handheld shower", mins: 30, e: 2,
  voice: "Bathrooms are hard, wet, and full of corners. A few changes do most of the work.",
  callouts: ["Grab bars screwed into studs.", "Shower chair or transfer bench.", "Handheld shower head.", "Non-skid mat and night light."],
  steps: [
    "Grab bars near the toilet and inside and outside the tub or shower. Screw them into studs or use proper anchors. Towel bars and suction cups aren't made to hold your weight.",
    "A shower chair lets you sit while you wash, which saves energy and helps with heat. A transfer bench straddles the tub wall so you sit down outside and slide in.",
    "A handheld shower head means you can rinse while seated.",
    "Non-skid mats or strips on anything that gets wet.",
    "Raised toilet seat or a frame with arms if standing up is hard.",
    "Night light from bed to bathroom.",
    "Keep the water lukewarm. Hot showers can bring out MS symptoms.",
    "Phone within reach. Leave the door unlocked if someone's home."
  ],
  shortcut: "Grab bars in studs, sit to shower, handheld head, non-skid floor, night light.",
  cheese: "An occupational therapist can do a home visit and tell you exactly what to put where. Ask your doctor for a referral.",
  avoid: ["Don't grab the towel bar, sink edge, or shower door to catch yourself.", "Don't take long hot showers on a fatigue day."],
  sources: [NIAROOM, STEADI],
  m: P({ kw: ["bathroom safety", "grab bar", "shower chair", "transfer bench"] })
},
{
  id: "acchome", grp: "access", title: "Fall-Proof the House in a Weekend", short: "Clear, light, rails, reach", mins: 60, e: 2,
  voice: "Most falls happen at home, mostly over stuff you stopped noticing years ago.",
  callouts: ["Clear the walkways and stairs.", "Lights at the top and bottom of stairs.", "Rails on both sides.", "Everyday stuff at waist height."],
  steps: [
    "Walk your usual path: bed, bathroom, kitchen, couch, door. Remove clutter, cords, and loose rugs. Tape down rugs you keep.",
    "Light switches at the top and bottom of stairs. Night lights in halls and the bathroom.",
    "Handrails on both sides of stairs, solidly attached.",
    "Move things you use every day to between waist and shoulder height. No step stools.",
    "A grab bar by the front door helps while you lock up.",
    "Keep your cane or rollator in the same spot every night, within reach of the bed.",
    "Ask your doctor to review your meds for dizziness and get your eyes and feet checked. That's half of fall prevention.",
    "Balance and strength exercise lowers fall risk. The exercise section has a seated balance track."
  ],
  shortcut: "Clear the path, light the stairs, rails both sides, everyday stuff at waist height.",
  cheese: "Split it up: one room a day for a week. Each one is a task here, and they all count.",
  avoid: ["Don't stand on chairs to reach high shelves.", "Don't rush to the phone or door. Let it ring."],
  sources: [STEADI, STEADI4, NIAROOM],
  m: P({ kw: ["fall proof", "fall prevention", "trip hazard", "home safety", "handrail", "night light"] })
},
{
  id: "accgame", grp: "access", title: "Gaming With Fatigue and Hand Pain", short: "Remap, toggle, rest, and keep playing", mins: 15, e: 1,
  voice: "Accessibility settings aren't easy mode. They're the developers admitting hands vary.",
  callouts: ["System button remapping.", "Hold-to-toggle and auto-sprint.", "Supported posture, controller on a pillow.", "Pause breaks and blink breaks."],
  steps: [
    "Check the game's accessibility menu first: hold-to-toggle, auto-sprint, aim assist, subtitles, less camera shake, slower timing windows.",
    "No option in the game? Xbox, PlayStation, and Switch all let you remap buttons at the system level for every game.",
    "Move hard inputs to easy buttons: sprint off the stick click, dodge to a shoulder button.",
    "Support your arms: a pillow on your lap under the controller, elbows resting. Lighter controllers help with grip fatigue.",
    "One-handed and adaptive controllers exist. AbleGamers has guides and sometimes helps people get equipment.",
    "Play in a cool room. Consoles and PCs heat a small space fast, and heat brings out MS symptoms.",
    "Look away and blink every 20 minutes or so. Long screen sessions dry out eyes, and Sjogren's makes it worse.",
    "Pick games that pause anywhere for bad-hand days."
  ],
  shortcut: "Accessibility menu, system remap, arms supported, cool room, breaks.",
  cheese: "Set a 45-minute timer when you start. When it goes off, stand, stretch your hands, drink water. Then keep playing if you want.",
  avoid: ["Don't push through hand pain for one more boss try.", "Don't play in a hot room in summer."],
  sources: [ABLE, REMAP, HOPEYE],
  m: P({ kw: ["gaming", "video games", "controller", "hand pain", "game accessibility", "remap", "gamer"] })
},
/* ---------- Meds & side effects ---------- */
{
  id: "medpreg", grp: "meds", title: "Pregabalin or Gabapentin: Side Effects", short: "Fog, dizzy, swelling, and the opioid warning", mins: 5, e: 1,
  voice: "Nerve pain meds work by turning the volume down. Sometimes they turn you down with it.",
  callouts: ["Drowsy, dizzy, foggy.", "Swelling in hands, feet, ankles.", "Opioids plus these: breathing risk.", "Never stop suddenly."],
  steps: [
    "Common side effects: sleepiness, dizziness, trouble concentrating, dry mouth, blurred vision, weight gain, constipation, and swelling in the hands or feet.",
    "Ask about timing. Taking more of the dose at night is sometimes an option to cut daytime fog. Your doctor decides.",
    "FDA warning: combined with opioids like tramadol, or with other sedating drugs, these can cause serious breathing problems. Make sure every prescriber knows your full list.",
    "Alcohol adds to the drowsiness. So do sleep aids and some allergy meds.",
    "Call your doctor about mood changes or any thoughts of self-harm. Crisis line: 988.",
    "911: swelling of the face, lips, tongue, or throat, trouble breathing, or very slow, shallow breathing.",
    "Don't stop suddenly. Stopping fast can cause withdrawal and, for some, seizures. Taper with your doctor.",
    "Fatigue from these overlaps with MS fatigue. Track which days are worse and bring it to your next visit.",
    MED
  ],
  shortcut: "Foggy or swollen: tell your doctor. With opioids: watch breathing. Never stop cold.",
  cheese: "Rate your fog 0 to 10 each morning for two weeks and bring the numbers. It makes the 'is it the med?' talk much shorter.",
  avoid: ["Don't drive until you know how it hits you.", "Don't double up after a missed dose."],
  sources: [MLPREG, FDAGABA],
  m: P({ kw: ["pregabalin", "lyrica", "gabapentin", "neurontin", "nerve pain med"] })
},
{
  id: "medglp", grp: "meds", title: "GLP-1 Tummy Trouble (With IBS)", short: "Nausea, constipation, and when it's serious", mins: 5, e: 1,
  voice: "GLP-1 meds slow your stomach down. Your eating habits have to slow down with it.",
  callouts: ["Smaller meals, stop when full.", "Go easy on greasy and fried.", "Sip water all day.", "Low-FODMAP fiber for constipation."],
  steps: [
    "The most common side effects are all in the gut: nausea, reflux, constipation, diarrhea, sometimes vomiting. They're usually worst after starting or raising a dose.",
    "Eat smaller meals and stop at the first sign of full. Your stomach empties more slowly now.",
    "Go easy on greasy, fried, and very sweet food. They're the usual nausea triggers.",
    "Sip water all day. Vomiting or diarrhea can dehydrate you fast.",
    "Constipation plus IBS: choose low-FODMAP fiber like oats, kiwi, and psyllium instead of beans or wheat bran. Add it slowly.",
    "Get protein at each meal to protect muscle while you lose weight.",
    "If side effects are rough, ask about staying on a dose longer before going up.",
    "Call right away or go to the ER: severe belly pain that won't stop, especially if it spreads to your back; vomiting you can't stop; can't keep fluids down; pain in the upper right belly with fever or yellow skin.",
    "Compounded versions aren't FDA-reviewed for safety or quality. Buy from a licensed pharmacy with a real prescription.",
    MED
  ],
  shortcut: "Small meals, less grease, sip water, low-FODMAP fiber. Severe belly pain: get seen.",
  cheese: "Eat the protein first. If you fill up fast, at least the important part got in.",
  avoid: ["Don't push through a big meal because it's dinnertime.", "Don't add a big fiber dose all at once with IBS."],
  sources: [CCGLP, FDACOMP, MLFOD],
  m: P({ kw: ["mounjaro", "tirzepatide", "zepbound", "ozempic", "wegovy", "semaglutide", "glp-1", "glp1", "weight loss shot"] })
},
{
  id: "meddry", grp: "meds", title: "Dry Mouth and Dry Eyes", short: "Sjogren's and med side effects, day to day", mins: 5, e: 1,
  voice: "Dry mouth isn't just annoying. Saliva protects your teeth, so this one's worth the effort.",
  callouts: ["Small sips of water all day.", "Sugar-free gum or lozenges.", "Bedroom humidifier, 40 to 50%.", "Preservative-free eye drops."],
  steps: [
    "Sip water in small amounts through the day, and drink with meals. Caffeine doesn't count toward water.",
    "Sugar-free gum or lozenges get saliva going. Many use xylitol, a sugar alcohol that can set off IBS, so try a small amount first.",
    "Use alcohol-free rinses and dry-mouth gels or sprays. Alcohol rinses make it worse.",
    "Run a humidifier at night, around 40 to 50% humidity, especially in winter and with the AC running.",
    "See the dentist more often and ask about prescription fluoride. Dry mouth means more cavities.",
    "Eyes: artificial tears. If you use them more than 4 times a day, choose preservative-free vials.",
    "Blink breaks during screens and reading. Keep fans and car vents off your face. Wraparound glasses help outside.",
    "Ask your doctor to check your med list. Pregabalin, antihistamines, and some antidepressants all dry you out. Prescription options exist for both mouth and eyes.",
    MED
  ],
  shortcut: "Sip water, sugar-free gum, humidifier at night, preservative-free drops, dentist more often.",
  cheese: "Keep a water bottle and drops in the same spot as your phone charger. They come with you every time.",
  avoid: ["Don't suck on sugary candy for dry mouth. Cavities.", "Don't use redness-relief drops for dry eye."],
  sources: [SJTIPS, NIDCR, SJEYE, HOPEYE],
  m: P({ kw: ["dry mouth", "dry eyes", "sjogren", "sjogrens", "xerostomia", "eye drops"] })
},
{
  id: "mednew", grp: "meds", title: "New Med, New Symptom?", short: "Side effect, MS, or something else", mins: 5, e: 1,
  voice: "A new symptom after a new med is a clue, not a verdict. Write it down and ask the pharmacist. It's free.",
  callouts: ["Log: what, when, how bad.", "Check the med's side effect list.", "Ask the pharmacist.", "Bring the log to your doctor."],
  steps: [
    "Write it down: what, when it started, how bad (0 to 10), and any med or dose change in the past few weeks.",
    "Look the med up on MedlinePlus. It lists common side effects and the ones that need a call.",
    "Call your pharmacist. They know interactions and timing, and it's free.",
    "Common and mild usually means watch it and mention it. New and getting worse means call the prescriber.",
    "911: trouble breathing, swelling of the face or throat, hives with dizziness, chest pain, or stroke signs.",
    "Don't stop a prescription on your own unless it's an emergency. Some, like pregabalin, need a taper.",
    "MS can look like a side effect too. If it's an old symptom flaring with heat or infection, see the 24-hour relapse check.",
    "Report serious side effects to the FDA through MedWatch. Patients can file too.",
    MED
  ],
  shortcut: "Log it, look it up, ask the pharmacist, call the prescriber if it's new and getting worse.",
  cheese: "Keep one note called 'Med changes' with dates. It answers the first question every doctor asks.",
  avoid: ["Don't add an over-the-counter fix without asking about interactions.", "Don't wait for your next appointment if it's getting worse."],
  sources: [MLPREG, MEDWATCH],
  m: P({ kw: ["side effect", "new symptom", "new medication", "new med", "drug interaction", "is it my meds"] })
},
/* ---------- Make ---------- */
{
  id: "wood2", grp: "make", title: "Woodworking 2: Cedar Planter Box", short: "Fence pickets and 2x2s, one afternoon", mins: 120, e: 2,
  voice: "Fence pickets are cheap, light, and already outdoor-ready. Perfect for a second project.",
  callouts: ["Cedar fence pickets.", "2x2 corner legs.", "Exterior screws and outdoor glue.", "Check square: diagonals match."],
  steps: [
    "Materials: about six cedar fence pickets, two 8-foot 2x2s, outdoor wood glue, and 1-1/4 inch exterior screws.",
    "Decide the size first. Have the store make the long cuts if you can.",
    "Cut four corner legs from the 2x2s. Cut picket pieces for the sides to the length you chose.",
    "Build two side panels: pickets glued and screwed to two legs. Drill pilot holes so the cedar doesn't split.",
    "Join the panels with the remaining pickets to make a box. Work upside down on a flat surface so it stays square.",
    "Check square: measure both diagonals. Equal means square. Nudge it before the glue sets.",
    "Add a floor of picket pieces on cleats and drill drain holes, or leave it bottomless on the ground.",
    "Sand the rough edges. Untreated cedar is fine for herbs and vegetables and resists rot on its own.",
    "Work seated at a table, use clamps instead of muscle, and wear safety glasses."
  ],
  shortcut: "Two panels, join them, check diagonals, add a floor with drain holes.",
  cheese: "Build it on a sawhorse table at sitting height. Same box, half the back pain.",
  avoid: ["Don't use pressure-treated wood for food plants unless you line it.", "Don't skip pilot holes in cedar. It splits."],
  sources: [CEDAR, OSHA],
  m: P({ kw: ["woodworking", "planter", "planter box", "cedar", "garden box", "raised bed"] })
},
{
  id: "conc1", grp: "make", title: "Concrete 1: Stepping Stones", short: "Mold, mix, pour, wait", mins: 60, e: 2,
  voice: "Concrete is a cake you can't eat. Mix it right, wait patiently, and it lasts decades.",
  callouts: ["Mold greased with release or cooking spray.", "Mix to thick oatmeal.", "Gloves, glasses, mask.", "Cover and keep damp to cure."],
  steps: [
    "Gear first: gloves, safety glasses, and a dust mask. Wet cement can burn skin, and the dry dust is bad to breathe.",
    "Mold: a sturdy plastic pan, cake pan, or homemade wood frame about 2 inches deep. Coat the inside with release or cooking spray.",
    "Mix in a bucket or tub. Add water a little at a time until it's like thick oatmeal: holds a shape, not soupy.",
    "Fill halfway, lay in a piece of wire mesh for strength if you have it, then fill to the top.",
    "Tap the sides to release bubbles. Smooth the top with a board or trowel.",
    "Decorate in the first hour: press in pebbles, leaves, a handprint, or tile pieces.",
    "Cover with plastic and keep it damp. Demold after 1 to 2 days and wait about a week before walking on it.",
    "Hot weather: work early in the shade. Concrete sets faster in heat, and so do you.",
    "Bags are 50 to 80 pounds. Buy smaller bags, have the store load them, and mix seated with a hoe in a low tub."
  ],
  shortcut: "Grease the mold, oatmeal-thick mix, mesh in the middle, cover and wait.",
  cheese: "Make a few at once. Mix one bag, fill 3 or 4 molds, done. They're also good gifts.",
  avoid: ["Don't mix bare-handed.", "Don't pour in full sun on a hot afternoon. It cracks."],
  sources: [SPRUCEST, LOWESST],
  m: P({ kw: ["concrete", "cement", "stepping stone", "stepping stones", "garden path"] })
}
);
})();
