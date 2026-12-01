/* Next Move field guides, part 10: Pet health. grp "pet". First aid only; a vet comes after every one of these. */
(() => {
const PMD = ["PetMD: Heimlich maneuver for dogs", "https://www.petmd.com/dog/emergency/common-emergencies/e_dg_choking"];
const PMC = ["PetMD: Heimlich maneuver for cats", "https://www.petmd.com/cat/general-health/how-to-perform-heimlich-maneuver-in-cats"];
const AVB = ["AVMA: Pet first aid brochure (PDF)", "https://ebusiness.avma.org/files/productdownloads/mcm-client-brochures-pet-first-aid-2023.pdf"];
const AVT = ["AVMA: First aid tips for pet owners", "https://www.avma.org/resources-tools/pet-owners/emergencycare/first-aid-tips-pet-owners"];
const RCCPR = ["American Red Cross: Dog CPR", "https://www.redcross.org/take-a-class/resources/learn-pet-first-aid/dog/cpr"];
const MSDE = ["MSD Veterinary Manual: What to do in a dog or cat emergency", "https://www.msdvetmanual.com/special-pet-topics/emergencies/what-to-do-in-a-dog-or-cat-emergency"];
const ASPF = ["ASPCA: People foods to avoid feeding your pets", "https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets"];
const ASPC = ["ASPCA Animal Poison Control: (888) 426-4435", "https://www.aspca.org/pet-care/aspca-poison-control"];
const PPH = ["Pet Poison Helpline: (855) 764-7661", "https://www.petpoisonhelpline.com/"];
const FDAX = ["FDA: Paws off xylitol, it's dangerous for dogs", "https://www.fda.gov/consumers/consumer-updates/paws-xylitol-its-dangerous-dogs"];
const FDAL = ["FDA: Lilies and cats, a dangerous combination", "https://www.fda.gov/animal-veterinary/animal-health-literacy/lovely-lilies-and-curious-cats-dangerous-combination"];
const RVC = ["Royal Veterinary College: Heatstroke in dogs and cats", "https://www.rvc.ac.uk/small-animal-vet/teaching-and-research/fact-files/heatstroke-in-dogs-and-cats"];
const AVW = ["AVMA: Warm weather pet safety", "https://www.avma.org/resources-tools/pet-owners/petcare/warm-weather-pet-safety"];
const AVV = ["AVMA: Pet safety in vehicles", "https://www.avma.org/resources-tools/pet-owners/petcare/pets-vehicles"];
const AAHAB = ["AAHA: Understanding canine bloat (GDV)", "https://www.aaha.org/resources/understanding-canine-bloat-gdv-a-medical-emergency/"];
const VCAB = ["VCA: Bloat (gastric dilatation and volvulus) in dogs", "https://vcahospitals.com/know-your-pet/bloat-gastric-dilatation-and-volvulus-in-dogs"];
const ACVS = ["American College of Veterinary Surgeons: Urinary obstruction in male cats", "https://www.acvs.org/small-animal/urinary-obstruction-in-male-cats/"];
const MSDU = ["MSD Veterinary Manual: Urinary emergencies in cats", "https://www.msdvetmanual.com/cat-owners/kidney-and-urinary-tract-disorders-of-cats/urinary-emergencies-in-cats"];
const TAMS = ["Texas A&M Vet Med: What to do if your pet is bitten by a snake", "https://vetmed.tamu.edu/news/pet-talk/snake-bites/"];
const WDJ = ["Whole Dog Journal: Bites from venomous snakes", "https://www.whole-dog-journal.com/care/how-to-prevent-or-treat-bites-from-poisonous-snakes/"];
const RCS = ["American Red Cross: Dog seizures", "https://www.redcross.org/take-a-class/resources/learn-pet-first-aid/dog/seizures"];
const CORS = ["Cornell Riney Canine Health Center: Managing seizures", "https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/managing-seizures"];
const RCB = ["American Red Cross: Bleeding in dogs", "https://www.redcross.org/take-a-class/resources/learn-pet-first-aid/dog/bleeding"];
const RCAPP = ["American Red Cross: Free Pet First Aid app", "https://www.redcross.org/about-us/news-and-events/news/2024/help-keep-your-pets-safe-with-free-pet-first-aid-app.html"];
const VCAC = ["VCA: Giving your dog a thorough home check-up", "https://vcahospitals.com/know-your-pet/giving-your-dog-a-thorough-home-check-up"];
const AAHAV = ["AAHA: Why regular veterinary visits matter", "https://www.aaha.org/resources/why-are-regular-veterinary-visits-important/"];
const TXHW = ["American Heartworm Society", "https://www.heartwormsociety.org/"];
const VCAP = ["VCA: Tips and tricks to give your pet a pill", "https://vcahospitals.com/resources/conditions-cat/medications/tips-and-tricks-to-give-your-pet-a-pill"];
const CORP = ["Cornell Vet: Giving your cat oral medications", "https://www.vet.cornell.edu/hospitals/pharmacy/consumer-clinical-care-guidelines-animals/giving-your-cat-oral-medications"];

const P = (o) => ({ head: ["anxious", "overwhelmed", "fine"], loc: ["home", "out"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "pet", "dog", "cat", "vet", "animal", "pet health", "pet first aid"])] });
const CALLVET = "Call your vet or the nearest 24-hour emergency vet on the way so they're ready for you.";

window.GUIDES.push(
{
  id: "petchoke", grp: "pet", title: "Pet Choking: The Heimlich for Dogs and Cats", short: "Can't breathe, pawing at the mouth", mins: 3, e: 2,
  voice: "A coughing pet is still moving air. A silent, panicking one needs your hands right now.",
  callouts: ["Look in the mouth and sweep.", "Fist in the soft spot under the ribs.", "Five thrusts, up and forward.", "Five back blows between the shoulders."],
  steps: [
    "Coughing hard but still breathing? Let them cough, keep them calm, and head to the vet. Only do the steps below if they can't breathe: gasping silently, blue or white gums, panic, or collapse.",
    "Protect your hands. A choking pet is terrified and may bite. Keep your face away from their mouth.",
    "Look first. Open the mouth with both hands and pull the tongue forward. If you can see the object, sweep it out sideways with a finger. Don't poke straight down; you can push it deeper.",
    "Large dog, standing: from behind, wrap your arms under the belly, fist in the soft spot just under the ribs, other hand over the fist. Give five quick thrusts, up and forward toward the ribs.",
    "Large dog, lying down: one hand on the back, the other squeezes the belly in and up toward the ribs.",
    "Small dog or cat: hold them with their back against your chest, head up. Give three to five quick upward thrusts under the ribs, with a fist for a big cat or fingertips for a small one.",
    "Still stuck? Give five firm back blows between the shoulder blades with an open palm. Small pets can be held by the hips, head down, while you pat. You can also lift a big dog's back legs like a wheelbarrow.",
    "Check the mouth again and repeat thrusts and blows until it comes out. If they go limp and stop breathing, switch to the Pet CPR guide while someone else drives.",
    "Even if it worked, see a vet today. Thrusts can bruise organs, and pieces can stay behind."
  ],
  shortcut: "Look, sweep, then 5 belly thrusts and 5 back blows. Repeat. Vet after, every time.",
  avoid: ["Don't do thrusts on a pet that's coughing and breathing. Coughing is working.", "Don't reach blindly down the throat.", "Don't skip the vet afterward because they seem fine."],
  sources: [PMD, PMC, AVB],
  m: P({ head: ["anxious", "overwhelmed"], kw: ["choking", "heimlich", "dog choking", "cat choking", "can't breathe", "stuck in throat", "gagging"] })
},
{
  id: "petcpr", grp: "pet", title: "Pet CPR", short: "Not breathing, no heartbeat", mins: 5, e: 3,
  voice: "Pet CPR buys time to reach the vet. Push hard, push fast, and let someone else drive.",
  callouts: ["Check breathing and heartbeat, 10 to 15 seconds.", "Hands on the widest part of the chest.", "30 compressions, 100 to 120 a minute.", "2 breaths into the nose, mouth held shut."],
  steps: [
    "Check fast: watch the chest for breathing and put your hand on the left side of the chest for a heartbeat. Can't find either in about 15 seconds? Start CPR. If unsure, start anyway.",
    "Get help moving. Someone else drives to the emergency vet while you do CPR. " + CALLVET,
    "Position: most dogs and cats on their side. Flat-chested breeds like bulldogs and pugs go on their back.",
    "Hand placement: small dogs and cats, wrap one hand around the chest just behind the elbows and squeeze with thumb and fingers. Most dogs, heels of both hands on the widest part of the chest. Deep, narrow chests like greyhounds, hands right over the heart, just behind the elbow.",
    "Compress hard and fast: 100 to 120 a minute (about two pushes a second), pushing in about a third to half the chest width. Let the chest come all the way back up each time.",
    "Every 30 compressions, give 2 breaths: close the mouth, extend the neck, and blow into the nose until the chest rises, about 1 second each.",
    "Check for a heartbeat and breathing every 2 minutes. If two of you are doing CPR, swap every 2 minutes; it's exhausting.",
    "Keep going until they breathe on their own or the vet team takes over."
  ],
  shortcut: "30 pushes, 2 breaths in the nose. Repeat all the way to the vet.",
  avoid: ["Don't do CPR on a pet that's breathing or has a heartbeat. You can break ribs on a living animal.", "Don't stop to check every few seconds. Checks are every 2 minutes."],
  sources: [RCCPR, AVB, MSDE],
  m: P({ head: ["anxious", "overwhelmed"], kw: ["pet cpr", "dog cpr", "cat cpr", "not breathing", "no heartbeat", "unconscious pet", "collapsed"] })
},
{
  id: "petpoison", grp: "pet", title: "Pet Ate Something Bad", short: "Poison steps and the danger list", mins: 5, e: 1,
  voice: "Speed beats guessing. Call first, with the package in your hand.",
  callouts: ["Grab the package.", "Call poison control.", "Vomit or chewed bits in a bag.", "The danger list on the fridge."],
  steps: [
    "Call right now, even if they seem fine: your vet, an emergency vet, ASPCA Animal Poison Control at (888) 426-4435, or Pet Poison Helpline at (855) 764-7661. Both hotlines run 24/7 and charge a consultation fee.",
    "Have ready: species, breed, age, weight, what they ate, how much, and how long ago. Grab the package or label.",
    "Don't make them vomit and don't give any medicine unless a vet or poison control tells you to.",
    "Bag up any vomit or chewed bits and bring them along.",
    "Skin or eyes exposed to a cleaner? Follow the label's instructions for people. Wash with soap and water or flush with water if it says so, then call.",
    "The danger list for dogs and cats: chocolate (darker is worse), coffee and caffeine, xylitol, grapes and raisins, onion, garlic, and chives, macadamia nuts, alcohol, and raw yeast dough.",
    "Xylitol, also called birch sugar, hides in sugar-free gum, mints, some peanut butters, chewable vitamins, toothpaste, and baked goods. It can be deadly for dogs.",
    "Cats: true lilies and daylilies are deadly. A little pollen licked off fur or a sip of the vase water can cause kidney failure. Keep them out of the house entirely.",
    "Also on the list: antifreeze, rodent bait, human medications, and household cleaners."
  ],
  shortcut: "Package in hand, call (888) 426-4435. Don't induce vomiting on your own.",
  avoid: ["Don't wait for symptoms. Many poisons look fine for hours.", "Don't give hydrogen peroxide, salt, or milk unless a vet tells you to.", "Don't bring lily bouquets into a home with cats."],
  sources: [ASPC, PPH, ASPF, FDAX, FDAL, AVT],
  m: P({ head: ["anxious", "overwhelmed", "fine"], kw: ["poison", "ate chocolate", "xylitol", "grapes", "lily", "toxic", "dog ate", "cat ate", "poison control"] })
},
{
  id: "petheat", grp: "pet", title: "Pet Heatstroke", short: "Cool first, then drive", mins: 5, e: 2,
  voice: "Heatstroke can turn deadly in minutes. Cool them where they are, then drive.",
  callouts: ["Shade or AC, right now.", "Cool tap water over the body.", "Fan blowing on them.", "Small sips, not forced."],
  steps: [
    "Signs: heavy panting that won't stop, thick drool, bright red or pale gums, wobbling, vomiting, confusion, or collapse. Flat-faced breeds, overweight, old, and thick-coated pets get it faster.",
    "Move them to shade or air conditioning right away.",
    "Cool first, transport second. Pour or hose cool tap water over the whole body, not ice water, and point a fan at them. Moving air is what does the cooling.",
    "Keep water away from the nose and mouth so they don't breathe it in.",
    "Offer small sips of water. Don't force it.",
    "Head to the vet once cooling is underway, with the AC on high and a fan or wet towel in the car. " + CALLVET,
    "Get them checked even if they perk up. Heatstroke can damage organs in ways that show up later.",
    "Prevention in hot weather: walk at dawn or after dark, carry water, test pavement with the back of your hand (too hot for you is too hot for paws), and never leave a pet in a parked car, not even with the windows cracked."
  ],
  shortcut: "Shade, cool hose, fan, then drive. Never ice.",
  avoid: ["Don't use ice or ice water. It slows cooling.", "Don't drape a wet towel over the back and leave it. It traps heat; keep re-wetting it or use running water.", "Don't leave a pet in a car for \"just a minute.\""],
  sources: [RVC, AVW, AVV, AVB],
  m: P({ head: ["anxious", "overwhelmed", "fine"], loc: ["home", "out", "car"], kw: ["heatstroke", "overheating", "hot dog", "hot car", "panting", "heat", "summer", "hot weather"] })
},
{
  id: "petbloat", grp: "pet", title: "Dog Bloat (GDV)", short: "Trying to vomit, nothing comes up", mins: 3, e: 1,
  voice: "Bloat is one of the fastest killers of big dogs. Seeing it early is the whole game.",
  callouts: ["Retching, nothing comes up.", "Swollen, tight belly.", "Restless, can't settle.", "Straight to the ER vet."],
  steps: [
    "Bloat, or GDV, is when the stomach fills with gas and twists. It can kill in hours. There is no home treatment.",
    "Classic signs: trying to vomit with nothing coming up (maybe some foam), drooling, pacing and unable to lie down, looking back at their belly.",
    "Later signs: a swollen, drum-tight belly behind the ribs, pale gums, fast breathing, weakness, collapse.",
    "If you suspect it, go to the emergency vet now. Don't wait to see if it passes. " + CALLVET,
    "Highest risk: large, deep-chested dogs like Great Danes, German Shepherds, Standard Poodles, Weimaraners, Dobermans, Boxers, setters, and Saint Bernards, especially from age 7.",
    "Lower the risk: two or three smaller meals a day instead of one big one, slow-feeder bowls for gulpers, and calm time after meals.",
    "High-risk breed? Ask your vet about a preventive stomach-tacking surgery (gastropexy), often done during a spay or neuter."
  ],
  shortcut: "Retching with nothing coming up in a big dog is an ER trip. Go now.",
  avoid: ["Don't give food, water, or medication to try to settle the stomach.", "Don't wait until morning."],
  sources: [AAHAB, VCAB],
  m: P({ head: ["anxious", "overwhelmed"], kw: ["bloat", "gdv", "twisted stomach", "dog retching", "swollen belly", "dry heaving"] })
},
{
  id: "petpee", grp: "pet", title: "Male Cat Can't Pee", short: "Straining in the litter box is an emergency", mins: 3, e: 1,
  voice: "A blocked male cat looks like a litter box problem and acts like a ticking clock.",
  callouts: ["In and out of the box.", "Little or no pee.", "Crying, hiding, licking.", "Carrier, ER vet."],
  steps: [
    "A male cat straining in the litter box with little or no pee may be blocked. That's an emergency that can kill in days, not a \"bad litter box day.\"",
    "Signs: many trips to the box, squatting with nothing or only drops coming out, crying, blood in the urine, licking the genitals, hiding, not eating.",
    "Go to the vet or ER vet today, even at night. " + CALLVET,
    "Easy to confuse with constipation. Straining in the box is a vet trip either way.",
    "Don't press on the belly. A full bladder can rupture.",
    "After treatment, the vet may suggest wet food, more water (fountains help), less stress, and a clean box for every cat plus one, because these blockages often come back."
  ],
  shortcut: "Male cat straining and nothing coming out = ER vet today.",
  avoid: ["Don't wait to see if it passes overnight.", "Don't squeeze the belly to check."],
  sources: [ACVS, MSDU],
  m: P({ head: ["anxious", "fine"], loc: ["home"], kw: ["cat can't pee", "blocked cat", "urinary blockage", "straining litter box", "cat peeing blood"] })
},
{
  id: "petsnake", grp: "pet", title: "Pet Snakebite", short: "Collar off, keep still, go", mins: 3, e: 1,
  voice: "There's no first aid for snakebite that beats a fast drive to the vet.",
  callouts: ["Collar off.", "Carry, don't walk.", "Keep bitten leg low and still.", "Leave the snake alone."],
  steps: [
    "Every snakebite is a vet trip, venomous or not. The U.S. has four venomous types: rattlesnakes, copperheads, cottonmouths, and coral snakes.",
    "Take the collar off right away. Head and neck swelling can make it choke them.",
    "Keep them calm and still. Carry small pets and help big dogs walk as little as possible.",
    "Go to the vet now. " + CALLVET,
    "Signs if you didn't see the bite: sudden pain, swelling on the face, neck, or front leg, puncture marks, wobbling, drooling, or acting strange.",
    "Skip the old tricks: no ice, no tourniquet, no cutting, no suction. The Merck Veterinary Manual lists them as useless or harmful.",
    "Prevention: clear tall grass, brush, and woodpiles, turn on lights and make some noise before letting pets out at night, and leash on trails."
  ],
  shortcut: "Collar off, carry them, drive. Don't treat it at home.",
  avoid: ["Don't try to catch or kill the snake. A photo from a distance is plenty.", "Don't give human pain meds."],
  sources: [TAMS, WDJ],
  m: P({ loc: ["home", "out"], kw: ["snake bite", "rattlesnake", "copperhead", "dog bitten by snake", "cottonmouth", "venomous snake"] })
},
{
  id: "petseize", grp: "pet", title: "Pet Seizure", short: "Time it, clear space, hands off", mins: 3, e: 1,
  voice: "You can't stop a seizure. You can keep them safe and time it.",
  callouts: ["Time it.", "Clear the area.", "Hands away from the mouth.", "Film it for the vet."],
  steps: [
    "Stay calm. A seizure looks terrible, but most end on their own within a couple of minutes.",
    "Start a timer. How long it lasts is the most important thing the vet needs to know.",
    "Clear space: move furniture and other pets away and block stairs. Don't restrain them.",
    "Keep your hands away from the mouth. They can't swallow their tongue, and they may bite without knowing who you are.",
    "Film it if you can, for the vet.",
    "Afterward they may be confused, wobbly, or seem blind for a while. Keep the room quiet and dim, and stay nearby.",
    "Emergency now if: it lasts more than 3 to 4 minutes, another one starts soon after, or they aren't recovering. " + CALLVET,
    "Call the vet the same day after a first-ever seizure. Keep a log with date, time, length, and what happened before."
  ],
  shortcut: "Timer on, room clear, hands off. Over 4 minutes means ER.",
  avoid: ["Don't put anything in their mouth.", "Don't try to hold them still."],
  sources: [RCS, AVB, CORS],
  m: P({ head: ["anxious", "overwhelmed"], loc: ["home"], kw: ["seizure", "dog seizure", "cat seizure", "epilepsy", "convulsing", "shaking"] })
},
{
  id: "petbleed", grp: "pet", title: "Pet Bleeding and Injuries", short: "Pressure, padding, careful moving", mins: 5, e: 2,
  voice: "Pressure, patience, and not getting bitten. That's most of it.",
  callouts: ["Muzzle if safe.", "Firm pressure, 3 minutes.", "Add layers, don't peel.", "Board or blanket stretcher."],
  steps: [
    "Protect yourself first. Hurt animals bite, even sweet ones. Don't hug them, keep your face away, and use a soft muzzle or gauze loop if they're snapping, unless they're vomiting, struggling to breathe, or a flat-faced breed.",
    "Wrap cats in a towel with just the head out.",
    "Bleeding: press a clean cloth firmly on the wound for at least 3 minutes without peeking.",
    "Soaking through? Don't remove it. Add more layers on top and keep pressing. Tape a firm, not tight, wrap in place for the drive.",
    "Something stuck in the wound? Leave it in. Pad around it.",
    "Pale gums, weakness, or bleeding from the nose, mouth, or rectum can mean internal bleeding. Keep them warm and quiet and go now.",
    "Moving them: small pets go in a carrier or box. For big dogs, use a board, blanket, or sled as a stretcher with two people. " + CALLVET,
    "Burns: flush with room-temperature water, cover with a damp towel, and go."
  ],
  shortcut: "Pressure for 3 full minutes, add layers, never peel. Then go.",
  avoid: ["Don't use a tourniquet unless a vet tells you to.", "Don't pull out anything stuck in the wound.", "Don't leave a muzzled pet alone."],
  sources: [AVT, MSDE, RCB],
  m: P({ head: ["anxious", "overwhelmed"], kw: ["dog bleeding", "cat bleeding", "pet injury", "cut paw", "hit by car", "wound", "muzzle"] })
},
{
  id: "peter", grp: "pet", title: "When to Go to the Emergency Vet", short: "Go now, call today, or watch", mins: 3, e: 1,
  voice: "Not every problem is an emergency. These are the ones that can't wait.",
  callouts: ["Go now: the 24-hour ER vet.", "Call today: phone your vet.", "Watch: write down times and details.", "Phone numbers on the fridge."],
  steps: [
    "Go now: trouble breathing or open-mouth breathing in a cat, collapse, pale, blue, or white gums, a seizure over 4 minutes, a swollen belly with retching, a male cat that can't pee, any poisoning, heatstroke, snakebite, bleeding that won't stop, being hit by a car, or severe pain.",
    "Also go now: eye injuries, a limb that won't move, or repeated vomiting with blood.",
    "Call your vet today: vomiting or diarrhea for more than a day, not eating for a day (cats sooner), limping, a first seizure that stopped, or a new lump that's growing.",
    "Watch and note: one vomit then normal, a mild limp that improves, or slightly low energy after a big day. Write down times and details.",
    "When in doubt, call. Most ER vets will tell you over the phone whether to come in.",
    "Save these in your phone now: your vet, the nearest 24-hour emergency vet, ASPCA Animal Poison Control (888) 426-4435, and Pet Poison Helpline (855) 764-7661."
  ],
  shortcut: "Breathing, bleeding, belly, bladder, brain (seizure), bite: those go now.",
  avoid: ["Don't wait for morning on any \"go now\" sign.", "Don't give human medicine. Many human pain relievers are toxic to pets."],
  sources: [MSDE, AVT, ACVS, AAHAB],
  m: P({ head: ["anxious", "fine", "overwhelmed"], kw: ["emergency vet", "should i go to the vet", "er vet", "pet emergency", "when to worry", "sick pet"] })
},
{
  id: "petkit", grp: "pet", title: "Pet First Aid Kit", short: "Build it once, on a calm day", mins: 20, e: 1,
  voice: "Build it once on a calm day, and you won't be digging for gauze at midnight.",
  callouts: ["Phone numbers and records.", "Gauze, nonstick pads, self-stick wrap.", "Digital thermometer and muzzle.", "Towel, spare leash."],
  steps: [
    "Do this on a calm day. A box, a bag, or a gallon zip bag is fine.",
    "Paper card: your vet, the nearest 24-hour emergency vet, ASPCA Animal Poison Control (888) 426-4435, Pet Poison Helpline (855) 764-7661, and animal control.",
    "A copy of each pet's records and current medications, plus a recent photo in case they get lost.",
    "Supplies: gauze roll (doubles as a muzzle), nonstick pads, self-sticking wrap, medical tape, clean towels, saline eyewash, a digital thermometer, blunt scissors, and gloves.",
    "A muzzle sized for your dog, a spare leash and collar, and a pillowcase or towel for wrapping a cat.",
    "A small travel version goes in the car, with water and a collapsible bowl.",
    "Get the free American Red Cross Pet First Aid app. It has step-by-step videos for more than 25 situations.",
    "Check the kit when you change smoke alarm batteries."
  ],
  shortcut: "Gauze, towel, muzzle, and a card of phone numbers. That's 80 percent of the kit.",
  avoid: ["Don't stock human pain relievers for pets.", "Don't stock hydrogen peroxide to make them vomit unless your vet says to."],
  sources: [AVB, AVT, RCAPP],
  m: P({ head: ["bored", "fine", "anxious"], loc: ["home"], kw: ["pet first aid kit", "dog first aid kit", "pet emergency kit", "prepare", "pet supplies"] })
},
{
  id: "petcheck", grp: "pet", title: "Monthly Nose-to-Tail Check", short: "Five minutes, while they're sleepy", mins: 10, e: 1,
  voice: "You know your pet's normal better than anyone. This is how you catch changes early.",
  callouts: ["Eyes, nose, ears.", "Lift the lip: gums and teeth.", "Hands over the body: lumps, ticks.", "Paws, nails, tail."],
  steps: [
    "Pick a calm moment, like right before a nap. Same day each month; put it in the List.",
    "Eyes: clear, no gunk, pupils the same size. Nose: no running, crusting, or sores.",
    "Ears: look and sniff. Redness, gunk, or a bad smell means a vet visit.",
    "Lift the lip: gums should be pink, not pale, blue, or red. Note bad breath, tartar, or broken teeth.",
    "Run your hands over the whole body: neck, chest, belly, legs. Note new lumps, sore spots, fleas, or ticks.",
    "Feel the heartbeat on the chest. In dogs, about 70 to 120 beats a minute at rest, steady. Breathing should look easy.",
    "Paws and tail: check between the toes for burrs, cuts, or foxtails, and check nail length.",
    "Write down anything new with the date. A lump that grows is a vet call.",
    "Yearly at minimum: a vet wellness exam, more often for seniors. The American Heartworm Society recommends heartworm prevention year-round for dogs and cats."
  ],
  shortcut: "Gums, lumps, ears, paws. Once a month, five minutes.",
  avoid: ["Don't skip monthly heartworm prevention in winter. Mosquitoes show up on warm winter days."],
  sources: [VCAC, AAHAV, TXHW],
  m: P({ head: ["bored", "fine"], loc: ["home"], kw: ["pet checkup", "home exam", "lumps", "ticks", "heartworm", "dog health", "cat health", "wellness"] })
},
{
  id: "petpill", grp: "pet", title: "Giving a Pet a Pill", short: "Hide it first, then the gentle way", mins: 5, e: 1,
  voice: "Most pill battles are lost in setup. Prep first, and it's a five-second job.",
  callouts: ["Hide it in a tiny treat.", "Head tilted up.", "Pill far back over the tongue.", "Mouth closed, rub the throat."],
  steps: [
    "Try hiding it first: a small bit of canned food or a soft treat molded around it. Give a plain treat first, then the pill treat, then another plain one.",
    "Check with your vet first. Some pills shouldn't be crushed or given with certain foods.",
    "Set up before you get the pet. Pill out, treat ready, calm voice.",
    "Cats: wrap in a towel with only the head out, on your lap or a smooth counter.",
    "Hold the head from above, thumb and fingers at the corners of the upper jaw. Tilt the nose to the ceiling; the jaw usually drops open.",
    "With your other hand, press the lower front teeth down and drop the pill far back over the tongue.",
    "Close the mouth, bring the head level, and gently rub the throat or blow lightly on the nose. A nose lick means they swallowed.",
    "Cats: follow with a little water from a syringe or a bit of wet food so the pill doesn't stick in the throat.",
    "Praise and a treat. You're doing this again tomorrow."
  ],
  shortcut: "Plain treat, pill treat, plain treat. Fastest pill ever.",
  avoid: ["Don't give a dry pill to a cat with nothing after it.", "Don't tilt the head back for liquid medicine. Squirt it into the cheek pouch instead."],
  sources: [VCAP, CORP],
  m: P({ head: ["fine", "cantstart", "bored"], loc: ["home"], kw: ["give pill", "pill cat", "pill dog", "medicine", "medication", "pill pocket"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
