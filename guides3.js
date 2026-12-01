/* Next Move field guides, part 3: Survival, Adulting, People skills. grp: "surv" | "adult" | "eq" */
window.GUIDES.push(
/* ---------------- SURVIVAL ---------------- */
{
  id: "bear", grp: "surv", title: "Bear Encounter", short: "Bear on the trail", mins: 5, e: 2,
  voice: "Don't run. You're not faster, and running says \"prey.\" Be a calm, loud, boring human.",
  callouts: ["Read the bear. Calm and unaware? Back off quietly. Watching you? Talk.", "Stand your ground. Talk low and calm, wave your arms slowly.", "Bear spray out, safety off. Aim low; it's your best tool.", "Keep the pack on. If a brown bear makes contact, it shields your back."],
  steps: ["Stop. Don't run, don't climb a tree, don't scream.", "Talk calmly so it knows you're human. Wave your arms slowly. Pick up small kids.", "Back away slowly, sideways if you can, never turning your back. Give it a way out.", "Bear spray ready. If it charges, spray at the face when it's close; many charges are bluffs.", "Brown or grizzly makes contact: play dead. Flat on your stomach, hands behind your neck, legs spread, pack on. Stay still until it leaves.", "Black bear attacks, or any bear attacks you in a tent or stalks you: fight back hard. Punch and kick at the face."],
  shortcut: "Make noise on the trail. Most attacks are surprise encounters. A bear that hears you coming usually leaves.",
  avoid: ["Don't play dead with a black bear.", "Don't run. Bears are much faster than people."],
  sources: [["National Park Service: Staying safe around bears", "https://home.nps.gov/subjects/bears/safety.htm"], ["National Park Service: Bear attacks", "https://home.nps.gov/articles/bearattacks.htm"]],
  m: { loc: ["out"], kw: ["bear"] }
},
{
  id: "lion", grp: "surv", title: "Mountain Lion Encounter", short: "Big cat watching you", mins: 5, e: 2,
  voice: "Cats chase things that run. So you get big, loud, and stubborn instead.",
  callouts: ["Face it. Keep eye contact. Never turn your back.", "Get big: jacket open and over your head, arms up.", "Pick up small kids right away, without bending low.", "Rocks and sticks are fair game if it acts aggressive."],
  steps: ["Stop. Do not run.", "Face the lion and hold your ground, or back away slowly while facing it.", "Pick up small children without crouching down.", "Make yourself look bigger: raise your arms, open your jacket, stand on something.", "Speak loudly and firmly. If it moves toward you, throw rocks or branches without bending over.", "If it attacks, fight back. Stay standing. Protect your head and neck."],
  shortcut: "Hike with others and keep kids in the middle of the group, not running ahead.",
  avoid: ["Don't crouch or bend over. It makes you look smaller, more like prey.", "Don't play dead. Fight."],
  sources: [["National Park Service: Mountain lion safety", "https://www.nps.gov/articles/mountain-lion-safety.htm"], ["Point Reyes NPS: Mountain lion habitat", "https://www.nps.gov/pore/planyourvisit/yoursafety_mountainlions.htm"]],
  m: { loc: ["out"], kw: ["mountain lion", "cougar", "puma", "big cat"] }
},
{
  id: "dog", grp: "surv", title: "Aggressive Dog", short: "Dog coming at you", mins: 5, e: 2,
  voice: "Be a tree. Boring trees don't get chased.",
  callouts: ["Read it: stiff body, hackles up, growling, staring.", "Be still. Arms in, turn sideways, eyes down. Calm, firm voice.", "Give it something else to bite: jacket, bag, anything.", "Knocked down? Curl into a ball, hands over the back of your neck."],
  steps: ["Don't scream and don't run.", "Stand still, sideways, arms close. Avoid direct eye contact.", "Say \"No\" or \"Go home\" in a calm, low voice.", "When it loses interest, back away slowly until it's out of sight.", "If it attacks, \"feed\" it your jacket, bag, or anything between you and it.", "If you go down: curl into a ball, protect your face and neck.", "Bitten: wash the wound with soap and water, get medical care, and report the dog."],
  shortcut: "Walking a route with a known problem dog? Change the route. Not fair, but effective.",
  avoid: ["Don't throw things at it unless it's already attacking.", "Don't turn your back and run."],
  sources: [["LA County: Preventing dog bites", "https://file.lacounty.gov/SDSInter/ceo/rmo/1204042_SafetyBulletin-PreventingDogBites-2026.pdf"], ["AVMA: Dog bite prevention", "https://www.avma.org/resources-tools/pet-owners/dog-bite-prevention"]],
  m: { kw: ["dog", "dog bite", "pit bull", "growling"] }
},
{
  id: "snake", grp: "surv", title: "Snakebite", short: "Bitten by a snake", mins: 10, e: 1,
  voice: "Forget the movies. Nobody's sucking anything out. Still, calm, hospital.",
  callouts: ["Back away. Don't try to catch or kill it.", "Keep the bitten limb still. Stay calm and stay put.", "Photo from a safe distance, if it's easy. Helps doctors choose treatment.", "Rings, watch, tight clothes off now, before swelling."],
  steps: ["Move away from the snake.", "Call 911.", "Keep still and calm. Movement spreads venom faster.", "Remove rings, watches, and tight clothing near the bite.", "Keep the bite at or below heart level if you can.", "Wait for help, or have someone else drive you. Don't drive yourself."],
  shortcut: "Remember its color and shape. That's enough; you don't need to identify the species.",
  avoid: ["Don't cut the wound, suck it, ice it, or use a tourniquet.", "Don't drive yourself. You could get dizzy or pass out."],
  sources: [["CDC: Venomous snakes, first aid", "https://www.cdc.gov/niosh/outdoor-workers/about/venomous-snakes.html"], ["Mayo Clinic: Snakebites first aid", "https://www.mayoclinic.org/first-aid/first-aid-snake-bites/basics/art-20056681"]],
  m: { loc: ["out"], kw: ["snake", "rattlesnake", "snakebite"] }
},
{
  id: "bees", grp: "surv", title: "Bee Swarm Attack", short: "Stung by a lot of bees", mins: 5, e: 3,
  voice: "This is the one time running is correct. Straight line, face covered, find a door.",
  callouts: ["Attacking bees? Go. Don't swat. Swatting makes it worse.", "Pull your shirt over your nose and mouth while you run.", "Get inside a car or building and shut the door.", "Scrape stingers out with a card or fingernail."],
  steps: ["Run away in a straight line. Don't stop.", "Cover your face and nose with your shirt or jacket.", "Get into a car or building. A few bees may follow; it's still better.", "Scrape stingers out sideways with a card or fingernail.", "Call 911 if there are many stings, trouble breathing, swelling of face or throat, or a known allergy."],
  shortcut: "Hear loud buzzing from a wall, tree, or ground hole? Leave quietly. Most attacks start with a disturbed nest.",
  avoid: ["Don't jump into water. They wait for you to come up.", "Don't swat or flail. It draws more bees."],
  sources: [["University of Arizona via Arizona Highways", "https://www.arizonahighways.com/blog/how-bee-safe-during-swarm-season"], ["City of La Verne: Bees", "https://www.laverneca.gov/180/Bees"]],
  m: { loc: ["out", "home"], kw: ["bee", "bees", "wasp", "hornet", "stung"] }
},
{
  id: "lost", grp: "surv", title: "Lost in the Woods", short: "No idea where the trail went", mins: 30, e: 1,
  voice: "Lost people walk. Found people sit. STOP: Stop, Think, Observe, Plan.",
  callouts: ["Stop moving. Sit against a tree. Drink some water.", "Whistle: three blasts, pause, repeat. Carries farther than a voice.", "Make yourself visible. Bright jacket out, space blanket open.", "Signal? Call 911. Save battery between calls."],
  steps: ["Stop the moment you think you're lost. Walking makes searches harder.", "Sit, breathe, drink water. Let the panic pass.", "Call 911 or text if you have any signal. Then lower your screen brightness and close apps.", "Stay put near an open spot where you can be seen.", "Signal: three whistle blasts, bright clothing, a space blanket.", "Stay warm and dry. Get out of wind and off cold ground before dark."],
  shortcut: "Before any hike, text someone your route and the time you'll be back. That one text starts the search.",
  avoid: ["Don't keep walking to \"find the trail.\"", "Don't wait until dark to get shelter sorted."],
  sources: [["Arrive Outdoors: STOP and stay put", "https://arriveoutdoors.com/what-to-do-if-you-get-lost-in-the-woods/"], ["Ultimate Survival Tips: If you get lost", "https://ultimatesurvivaltips.com/blogs/ready-answers/what-should-i-do-if-i-get-lost-in-the-woods"]],
  m: { loc: ["out"], kw: ["lost", "woods", "trail", "hike"] }
},
{
  id: "water", grp: "surv", title: "Make Water Safe to Drink", short: "Tap water is iffy", mins: 30, e: 2,
  voice: "Clear first, then kill the germs. Boiling wins. Bleach is backup.",
  callouts: ["Boil: rolling boil for 1 minute. 3 minutes above 6,500 feet.", "Bleach: 8 drops per gallon of plain unscented bleach. Wait 30 minutes.", "Store in clean containers with tight lids.", "Cloudy? Filter through a cloth or coffee filter first, or let it settle."],
  steps: ["Cloudy water: filter through a clean cloth, paper towel, or coffee filter, or let it settle and pour off the clear part.", "Best: bring to a rolling boil for 1 minute (3 minutes above 6,500 ft). Let cool.", "No way to boil: use plain unscented bleach (5 to 9%). 8 drops per gallon, 2 drops per quart.", "Cloudy, colored, or very cold water: double the bleach.", "Stir and wait at least 30 minutes before drinking.", "Store in clean, covered containers."],
  shortcut: "Boiled water tastes flat. Pour it back and forth between two containers to fix it.",
  avoid: ["Don't use scented or splash-less bleach.", "Boiling and bleach won't remove fuel or chemicals. Use bottled water if you suspect those."],
  sources: [["CDC: Make water safe in an emergency", "https://www.cdc.gov/water-emergency/about/index.html"], ["CDC fact sheet (PDF)", "https://www.cdc.gov/water-emergency/media/pdfs/make-water-safe-during-emergency-p.pdf"]],
  m: { kw: ["water", "boil", "drinking water", "boil notice"] }
},
{
  id: "hypothermia", grp: "surv", title: "Too Cold: Hypothermia", short: "Shivering, fumbling, slurring", mins: 30, e: 1,
  voice: "Shivering is the warning light. Confused and clumsy means it's getting serious.",
  callouts: ["Know the signs: shivering, exhaustion, fumbling hands, confusion, slurred speech.", "Wet clothes off. Wet steals heat fast.", "Warm the center first: chest, neck, head, groin. Dry blankets, layered.", "Warm, sweet, non-alcohol drinks if fully awake."],
  steps: ["Get the person somewhere warm and out of wind.", "Remove wet clothing.", "Warm the center of the body first: chest, neck, head, groin. Use blankets, an electric blanket, or skin-to-skin under loose dry layers.", "Give warm drinks only if they're alert. No alcohol.", "Once warmer, keep them dry and wrapped, including head and neck.", "Body temperature below 95°F, confused, or very drowsy: call 911."],
  shortcut: "Cotton kills in cold rain. Wool or synthetic layers keep you warm even when wet.",
  avoid: ["Don't give drinks to someone who's not fully awake.", "Don't rub their arms and legs hard. Warm the core first."],
  sources: [["CDC: Extreme cold guide (PDF)", "https://stacks.cdc.gov/view/cdc/5689/cdc_5689_DS1.pdf"], ["CDC: Hypothermia warning signs", "https://archive.cdc.gov/www_cdc_gov/media/pressrel/fs050224.htm"]],
  m: { loc: ["out", "home"], kw: ["cold", "freezing", "hypothermia", "shivering"] }
},
{
  id: "wildfire", grp: "surv", title: "Wildfire Nearby", short: "Smoke, evacuation alert", mins: 15, e: 2,
  voice: "When they say go, go. Houses get rebuilt. People don't.",
  callouts: ["Alerts on. Follow official instructions, not rumors.", "Car backed in, facing out, gas tank up.", "Go-bag in the car early.", "N95 mask for smoke. Cloth masks don't stop it."],
  steps: ["Turn on emergency alerts and local news.", "Told to evacuate? Leave immediately. Take pets.", "Back the car in facing the road so you can leave fast.", "Pack the go-bag, meds, documents, and chargers.", "Smoky air: stay inside with windows shut, or wear an N95 outside.", "See a fire or get trapped: call 911."],
  shortcut: "Know two ways out of your neighborhood. Fires close roads.",
  avoid: ["Don't wait to see how close it gets.", "Don't go back until officials say it's safe."],
  sources: [["Ready.gov: Wildfires", "https://www.ready.gov/wildfires"], ["Ready.gov: Evacuation", "https://www.ready.gov/evacuation"]],
  m: { kw: ["wildfire", "smoke", "evacuate", "evacuation", "brush fire"] }
},
{
  id: "followed", grp: "surv", title: "Being Followed", short: "Same car, same face, again", mins: 10, e: 2,
  voice: "Rule one: don't go home. Never lead them to your door.",
  callouts: ["Same car after three or four turns? Treat it as real.", "Test it: make several turns down busy streets.", "Drive to a police or fire station, or a busy open business. Honk.", "Get the plate and description if it's safe. Call 911."],
  steps: ["On foot: cross the street and head for a well-lit, busy place.", "Walk into an open business and tell the staff. Call 911.", "Really scared? Yell for help. Loud is good.", "In a car: make several turns. Still there? It's not a coincidence.", "Don't go home. Drive to a police station, fire station, or busy store, and honk.", "Note the plate, make, and color. Stay on with 911."],
  shortcut: "Save the address of your nearest 24-hour police or fire station in your maps now.",
  avoid: ["Don't confront them.", "Don't pull over somewhere empty to \"see what they do.\""],
  sources: [["Palo Alto Police: Personal safety", "https://www.paloalto.gov/Departments/Police/Crime-Prevention-Tips/Personal-Safety"], ["NYPD: Driving and parking safety (PDF)", "https://www.nyc.gov/assets/nypd/downloads/pdf/crime_prevention/NYPDcptips_DrivingParking.pdf"]],
  m: { kw: ["followed", "following me", "stalked", "stalker", "hunted"] }
},
{
  id: "attacker", grp: "surv", title: "Active Attacker: Run, Hide, Fight", short: "Shots fired, attacker in the building", mins: 5, e: 3,
  voice: "Run if you can. Hide if you can't. Fight only if you must. In that order.",
  callouts: ["Know your exits. Notice them anywhere new.", "RUN: leave everything. Warn others if it's safe.", "HIDE: lock and block the door, lights off, out of sight.", "Phone silent. Call or text 911 when safe."],
  steps: ["RUN: get out. Leave your things. Help others if you can, but go.", "Once safe, call 911: location, number of attackers, description, weapons.", "HIDE if you can't get out: a room that locks. Block the door. Lights off. Silence your phone.", "Stay quiet and out of sight until police say it's clear.", "FIGHT only as a last resort: commit fully, use anything at hand, work as a group.", "When police arrive: hands up and empty. Do what they say."],
  shortcut: "Make a habit of spotting two exits when you walk into a store, theater, or office. Takes two seconds.",
  avoid: ["Don't stop to grab belongings.", "Don't run toward police with anything in your hands."],
  sources: [["Ready.gov: Active shooter info sheet (PDF)", "https://www.ready.gov/sites/default/files/2024-03/ready.gov_active-shooter_hazard-info-sheet.pdf"], ["Ready.gov: Mass gathering incidents", "https://www.ready.gov/mass-gatherings-incidents"]],
  m: { kw: ["shooter", "shots", "gunfire", "gun", "attacker"] }
},
{
  id: "nuclear", grp: "surv", title: "Nuclear or Radiation Alert", short: "Blast or fallout warning", mins: 30, e: 2,
  voice: "Get inside. Stay inside. Stay tuned. The walls do the work.",
  callouts: ["Get inside the nearest solid building. Brick or concrete is best.", "Go to the basement or middle of the building, away from walls and roof.", "Stay tuned: battery radio, alerts, official instructions.", "Were you outside? Bag your outer clothes and shower."],
  steps: ["Warning or flash: get inside the nearest sturdy building right away.", "Go to the basement or the center of the building. Stay away from outer walls and the roof.", "Stay inside for at least 24 hours unless officials say otherwise. Stay where you are; don't go collect family.", "If you were outside, take off outer clothes, bag them, and shower or wipe down. Don't use conditioner.", "Listen for official instructions on a radio or phone.", "Eat and drink only packaged food and water."],
  shortcut: "The basement of a big brick or concrete building beats driving away. Fallout is most dangerous in the first hours.",
  avoid: ["Don't get in the car to outrun it.", "Don't go outside to look."],
  sources: [["Ready.gov: Radiation emergencies", "https://www.ready.gov/radiation"], ["Ready.gov: Nuclear explosion info sheet (PDF)", "https://www.ready.gov/sites/default/files/2020-03/nuclear-explosion-information-sheet.pdf"]],
  m: { kw: ["nuclear", "radiation", "fallout", "nuke"] }
},
{
  id: "intruder", grp: "surv", title: "Someone Broke In", short: "Noise downstairs, door forced", mins: 10, e: 2,
  voice: "Your stuff is insured. You aren't replaceable. Get out or lock in, then call.",
  callouts: ["Lock yourself in a room. Block the door if you can.", "Call 911. Can't talk? Leave the line open or text 911 if your area supports it.", "Safe way out, like a ground-floor window? Use it.", "Stay quiet and stay put until police arrive."],
  steps: ["If you can get out safely, leave and call 911 from outside.", "If not, get into a room that locks, with your phone. Lock and block the door.", "Call 911. Give your address first. If you can't talk, leave the line open.", "Stay quiet. Don't go investigate.", "Stay put until police tell you it's clear.", "Don't touch anything afterward. Police need it as-is."],
  shortcut: "Keep your phone and a charger by the bed at night. It's the most important tool in this guide.",
  avoid: ["Don't confront the intruder to protect property.", "Don't walk in if you come home to a door forced open. Back away and call."],
  sources: [["SafeHome.org: Surviving a home invasion", "https://www.safehome.org/home-safety/survive-home-invasion/"], ["ADT: If someone breaks in", "https://www.adt.com/resources/what-to-do-if-someone-breaks-into-your-house"]],
  m: { loc: ["home"], kw: ["intruder", "break in", "broke in", "burglar", "someone in the house"] }
},
{
  id: "grabbed", grp: "surv", title: "Grabbed or Carjacked", short: "Someone wants your car, or you", mins: 5, e: 3,
  voice: "Give them the car. Never give them you. Noise, distance, light.",
  callouts: ["Carjacking: give up the keys. Toss them away from you and move the other way.", "Hands visible, no sudden moves.", "Grabbed by the wrist: rotate toward their thumb and pull out hard.", "Run toward light and people. Yell. Call 911."],
  steps: ["Someone wants your car: don't argue. Hand over or toss the keys and step away.", "Keep your hands visible. Don't make sudden moves.", "Someone grabs you: yell loud and specific. \"Back off! Call 911!\"", "Wrist grab: twist your arm toward their thumb, the weakest part of the grip, and pull free.", "Grabbed from behind: drop your weight, turn into them, and break toward an exit.", "Get to a lit, busy place. Call 911 with a description."],
  shortcut: "Walk to your car with keys in hand and look inside before you get in. Lock doors the moment you sit down.",
  avoid: ["Don't fight over a car.", "Don't let anyone move you to a second location. Fight and make noise to prevent it."],
  sources: [["Metropolitan Police DC: Carjacking", "https://mpdc.dc.gov/page/vehicle-theft-and-carjacking"], ["City of Hialeah: Self-defense basics", "https://www.hialeahfl.gov/844/Personal-Safety-Self-Defense"]],
  m: { loc: ["car", "out"], kw: ["carjack", "grabbed", "attacked", "mugged", "robbed"] }
},
/* ---------------- ADULTING ---------------- */
{
  id: "budget", grp: "money", title: "Make a Simple Budget", short: "Where does the money go?", mins: 45, e: 2,
  voice: "A budget is just telling your money where to go instead of asking where it went.",
  callouts: ["Money in: list every paycheck and benefit, per month.", "Money out: rent, bills, debts, groceries, gas.", "Two columns: needs and wants. Check off as you pay.", "Something to savings, even $10. Habit first, amount later."],
  steps: ["Write down monthly income from every source.", "List fixed bills: rent, utilities, phone, insurance, loan payments.", "Look at last month's bank statement for the rest: groceries, gas, eating out, subscriptions.", "Subtract out from in. That's your gap or your cushion.", "Pick one or two goals: an emergency fund, one debt.", "Check it once a week for a month. Adjust the guesses."],
  shortcut: "Use your bank's spending view instead of tracking by hand. It sorts most of it for you.",
  avoid: ["Don't aim for perfect on the first try.", "Don't forget once-a-year costs like car registration. Divide by 12."],
  sources: [["CFPB: Create a budget and stick with it", "https://www.consumerfinance.gov/archive/blog/budgeting-how-to-create-a-budget-and-stick-with-it/"], ["CFPB: Your Money, Your Goals toolkit (PDF)", "https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_financial-empowerment_toolkit.pdf"]],
  m: { loc: ["home"], kw: ["budget", "money", "spending", "broke", "paycheck"] }
},
{
  id: "credit", grp: "money", title: "Check Your Credit Report", short: "Free, weekly, legit", mins: 30, e: 1,
  voice: "Free means free. You never need a paid service just to see your report.",
  callouts: ["Go to AnnualCreditReport.com. That's the official free site.", "Pull all three bureaus: Equifax, Experian, TransUnion.", "Look for accounts you don't recognize or wrong balances.", "Not applying for credit soon? A free freeze blocks new accounts."],
  steps: ["Go to AnnualCreditReport.com (type it yourself; skip ads and look-alikes).", "Request reports from all three bureaus. Free weekly.", "Check names, addresses, and every account.", "Something wrong? Dispute it with the bureau that shows it, online.", "Consider a free credit freeze at each bureau. Lift it when you need credit."],
  shortcut: "Put \"Check credit\" on your list as a repeating task every 3 months.",
  avoid: ["Don't pay for a report. The official one is free.", "Don't click credit-report links in emails or texts."],
  sources: [["FTC: Free credit reports", "https://consumer.ftc.gov/articles/free-credit-reports"], ["AnnualCreditReport.com", "https://annualcreditreport.com/"]],
  m: { kw: ["credit", "credit score", "credit report", "identity"] }
},
{
  id: "medbill", grp: "adult", title: "Fight a Medical Bill", short: "Bill looks wrong or huge", mins: 45, e: 2,
  voice: "The first bill is an opening offer, not a verdict. Ask questions.",
  callouts: ["Ask for an itemized bill. Look for duplicates and things you didn't get.", "Call the billing office. Calm, specific, and take notes.", "Compare to your insurer's Explanation of Benefits.", "Ask about payment plans and financial assistance."],
  steps: ["Don't pay yet. Ask the provider for an itemized bill.", "Compare it to the Explanation of Benefits from your insurer.", "Circle duplicates, wrong dates, or services you didn't get.", "Call billing. Write down the date, the name, and what they said.", "Disagree? Ask how to dispute it, and ask your insurer to review.", "Can't pay? Ask about financial assistance, discounts, or a payment plan."],
  shortcut: "Uninsured or self-pay and the bill is $400+ over your good faith estimate? You may be able to dispute it through CMS.",
  avoid: ["Don't ignore it. Ask for a hold while it's disputed.", "Don't put it on a credit card before you've checked it."],
  sources: [["CFPB: If you can't pay a medical bill", "https://www.consumerfinance.gov/ask-cfpb/what-should-i-do-if-i-cant-pay-a-medical-bill-en-2125/"], ["CMS: Dispute a medical bill", "https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/dispute-bill"]],
  m: { kw: ["medical bill", "hospital bill", "bill", "insurance", "eob"] }
},
{
  id: "complaint", grp: "adult", title: "Complain and Actually Get Results", short: "Broken product, bad service", mins: 30, e: 2,
  voice: "Calm and specific beats loud and angry. Know what you want before you call.",
  callouts: ["Gather proof: receipt, order number, photos.", "Write down what happened and what you want: refund, repair, or replacement.", "Stay calm and polite. The rep isn't the problem.", "No luck? Go up the chain in writing."],
  steps: ["Decide what fixes it: refund, replacement, repair, or credit.", "Gather the receipt, order number, dates, and photos.", "Contact customer service. Say what happened in two sentences and what you want.", "Get the rep's name and a reference number.", "Not fixed? Ask for a supervisor, or email a manager or the company's executive office.", "Still stuck? Dispute the charge with your card company, or file with your state attorney general."],
  shortcut: "End with: \"What can you do for me today?\" Then go quiet and let them answer.",
  avoid: ["Don't vent at the rep.", "Don't accept \"there's nothing we can do\" on the first call."],
  sources: [["Checkbook: How to complain", "https://www.checkbook.org/puget-sound-area/how-to-complain/"], ["Checkbook (Boston): Go to the top", "https://www.checkbook.org/boston-area/how-to-complain/"]],
  m: { kw: ["complain", "complaint", "refund", "customer service", "broken"] }
},
{
  id: "jump", grp: "adult", title: "Jump-Start a Car", short: "Click click, nothing", mins: 20, e: 2,
  voice: "Red to dead, red to good, black to good, black to metal. Say it out loud.",
  callouts: ["Red clamp on the dead battery's + terminal.", "Other red clamp on the good battery's +.", "Black clamp on the good battery's −.", "Last black clamp on bare metal on the dead car, away from the battery."],
  steps: ["Park the good car close, but not touching. Both off, parking brakes on.", "Red to the dead battery +, then red to the good battery +.", "Black to the good battery −, then black to unpainted metal on the dead car.", "Start the good car. Let it run a few minutes.", "Try the dead car. Once running, remove cables in reverse order.", "Drive it 20 minutes or more to recharge."],
  shortcut: "A portable jump starter pack means you don't need a second car. Keep it charged in the trunk.",
  avoid: ["Don't let the clamps touch each other once connected.", "Don't jump a cracked or leaking battery."],
  sources: [["Kelley Blue Book: How to jump-start a car", "https://www.kbb.com/car-advice/how-to-jump-start-battery/"], ["State Farm: Jump-start a car", "https://www.statefarm.com/simple-insights/auto-and-vehicles/how-to-jump-start-a-car"]],
  m: { loc: ["car", "out", "home"], kw: ["dead battery", "jump", "won't start", "battery"] }
},
{
  id: "flat", grp: "adult", title: "Change a Flat Tire", short: "Tire's flat", mins: 30, e: 3,
  voice: "Loosen on the ground, lift, swap, tighten in a star. That's the whole job.",
  callouts: ["Flat ground, hazards on, parking brake on. Wedge a wheel.", "Loosen lug nuts a half turn while the tire is still on the ground.", "Jack at the frame point shown in your manual.", "Spare on, tighten in a star pattern."],
  steps: ["Get far off the road on flat ground. Hazards and parking brake on.", "Wedge the wheel diagonally opposite the flat.", "Remove the hubcap. Loosen the lug nuts about a half turn. Don't remove yet.", "Jack the car up at the frame point until the tire is off the ground.", "Remove nuts and flat. Put the spare on. Hand-tighten the nuts.", "Lower the car. Tighten nuts fully in a star pattern. Check spare pressure soon."],
  shortcut: "Small \"donut\" spares are for short, slow trips. Check the limits printed on the spare and get the real tire fixed soon.",
  avoid: ["Don't change it on a busy shoulder. Call roadside instead.", "Don't put any part of your body under a car on a jack."],
  sources: [["Allstate: Change a flat in 9 steps", "https://www.allstate.com/resources/car-insurance/how-to-change-a-flat-tire"], ["Car and Driver: How to change a tire", "https://www.caranddriver.com/features/a26012411/how-to-change-tire/"]],
  m: { loc: ["car", "out"], kw: ["flat", "tire", "flat tire"] }
},
{
  id: "toilet", grp: "adult", title: "Clogged Toilet", short: "Water's rising", mins: 15, e: 2,
  voice: "Stop the water first. Panic flushing is how floors get ruined.",
  callouts: ["Rising? Lift the tank lid and push the flapper down to stop it.", "Use a flange plunger, the kind with the extra cup underneath.", "Shutoff valve behind the toilet. Turn it clockwise.", "Towels down, bucket ready."],
  steps: ["Don't flush again.", "Water rising? Lift the tank lid and press the flapper closed. Turn the shutoff valve behind the toilet clockwise.", "Put towels around the base.", "Use a flange plunger. Make sure the cup is covered with water.", "Seal it over the hole. Push gently first, then plunge hard 15 to 20 times.", "Still stuck? Try a toilet auger, or call a plumber."],
  shortcut: "A squirt of dish soap and a bucket of hot (not boiling) water poured from waist height can loosen a soft clog.",
  avoid: ["Don't use boiling water. It can crack porcelain.", "Don't mix drain chemicals, and don't plunge after using them."],
  sources: [["The Spruce: Unclog a toilet with a plunger", "https://www.thespruce.com/unclogging-a-toilet-with-a-plunger-2719030"], ["Stroud District Council: Unblock a toilet (PDF)", "https://www.stroud.gov.uk/media/wgnbpdxx/how-to-unblock-a-toilet.pdf"]],
  m: { loc: ["home"], kw: ["toilet", "clog", "clogged", "overflow"] }
},
{
  id: "lease", grp: "adult", title: "Renting: Protect Your Deposit", short: "Signing a lease, moving in", mins: 60, e: 2,
  voice: "Photos on day one are how you get your deposit back on the last day.",
  callouts: ["Read the whole lease. Notice periods, fees, deposit rules.", "Photo and video every room on move-in, with timestamps.", "Fill out the move-in checklist. Keep a copy.", "Keys, codes, and the landlord's contact, all in one note."],
  steps: ["Read the lease before signing or paying. Ask about anything unclear.", "Note: rent due date, late fees, notice period, pet rules, who fixes what.", "On move-in day, photograph and video every room, closet, and appliance.", "Fill out the move-in checklist, sign it, and keep a copy.", "Report problems in writing (email or text), not just verbally.", "At move-out, repeat the photos and request a final walkthrough."],
  shortcut: "Email your move-in photos to yourself and the landlord. Now there's a dated record nobody can argue with.",
  avoid: ["Don't sign anything you haven't read.", "Don't pay a deposit in cash without a receipt."],
  sources: [["UGA Extension: Checklist for the smart renter", "https://fieldreport.caes.uga.edu/publications/C1217/essential-checklist-for-the-smart-renter/"], ["Reliant: Moving checklist for renters (PDF)", "https://www.reliant.com/content/dam/reliant/en/marketing/documents/pdfs/moving/Reliant%20Moving%20Checklist%20for%20Renters.pdf"]],
  m: { kw: ["lease", "rent", "landlord", "apartment", "deposit", "moving"] }
},
/* ---------------- PEOPLE SKILLS (EQ) ---------------- */
{
  id: "feeling", grp: "eq", title: "Name the Feeling", short: "Something's off and you can't tell what", mins: 5, e: 1,
  voice: "Name it to tame it. Putting a feeling into words turns the volume down.",
  callouts: ["Check your body: chest, jaw, stomach, shoulders.", "What's the weather in there? Storm, fog, heat?", "Get specific. \"Bad\" is vague. Hurt? Embarrassed? Disappointed?", "Write one sentence: \"I feel ___ because ___.\""],
  steps: ["Pause. Notice where it sits in your body.", "Pick a rough family: mad, sad, scared, glad, or ashamed.", "Get more specific: annoyed, lonely, anxious, overwhelmed, left out, embarrassed.", "Say or write it: \"I feel ___ because ___.\"", "Ask: what do I need right now? Rest, space, help, food, a talk?"],
  shortcut: "Search \"feelings wheel\" and save the image on your phone. Pointing at a word is easier than finding one.",
  avoid: ["Don't judge the feeling. It's information, not a verdict.", "Don't confuse thoughts with feelings. \"I feel like they hate me\" is a thought."],
  sources: [["Torre & Lieberman: Affect labeling as emotion regulation", "https://journals.sagepub.com/doi/10.1177/1754073917742706?icid=int.sj-abstract.citing-articles.3"], ["Lieberman et al.: Putting feelings into words (PubMed)", "https://pubmed.ncbi.nlm.nih.gov/17576282/"]],
  m: { head: ["anxious", "scattered"], kw: ["upset", "feel off", "emotional", "feeling"] }
},
{
  id: "calm", grp: "eq", title: "Calm Down Before You Reply", short: "Angry, about to fire off a text", mins: 10, e: 1,
  voice: "Angry-you writes checks calm-you has to cash. Put the phone down first.",
  callouts: ["Phone face down. Nothing gets sent right now.", "Breathe slow: in for 4, out for 6. A few rounds.", "Cold water, on your face or in a glass.", "Give it time. Ten minutes, a walk, or sleep on it."],
  steps: ["Stop. Don't send, post, or say the thing yet.", "Breathe slowly. Make the exhale longer than the inhale.", "Notice the body: unclench your jaw, drop your shoulders.", "Move: walk outside, splash cold water, count to 10 (or 100).", "Write the angry version in your notes app. Don't send it.", "Once calmer, ask: what outcome do I actually want? Reply for that."],
  shortcut: "\"Let me think about this and get back to you\" is a complete reply.",
  avoid: ["Don't decide anything big while you're flooded.", "Don't vent to someone who'll pour gas on it."],
  sources: [["MedlinePlus: Learn to manage your anger", "https://www.medlineplus.gov/ency/patientinstructions/000858.htm"], ["Healthline: How to control anger", "https://www.healthline.com/health/mental-health/how-to-control-anger"]],
  m: { head: ["anxious"], kw: ["angry", "mad", "furious", "pissed", "argument", "fight"] }
},
{
  id: "apology", grp: "eq", title: "Apologize Well", short: "You messed up", mins: 15, e: 2,
  voice: "No \"but.\" No \"if.\" Name it, own it, fix it, and don't do it again.",
  callouts: ["Name exactly what you did. \"Yesterday, I said...\"", "Let them react. Listen without defending.", "Offer to repair what you can.", "Follow through. Changed behavior is the real apology."],
  steps: ["Be specific about what you did.", "Own it: \"I was wrong\" or \"That was on me.\"", "Name the impact: \"That embarrassed you in front of everyone.\"", "Say you're sorry, plainly.", "Offer repair: \"How can I make it right?\"", "Say what you'll do differently, then do it."],
  shortcut: "Short beats long. A long apology turns into being about you.",
  avoid: ["Don't say \"I'm sorry if you were offended.\"", "Don't explain your reasons unless they ask."],
  sources: [["Columbia Ombuds: Elements of an effective apology (PDF)", "https://ombuds.columbia.edu/sites/default/files/content/Self%20Help/Elements%20of%20an%20Effective%20Apology.pdf"], ["Lily Manne: How to apologize effectively", "https://www.lilymanne.com/journal/how-to-apologize-effectively"]],
  m: { kw: ["apologize", "sorry", "messed up", "my fault", "apology"] }
},
{
  id: "hardtalk", grp: "eq", title: "Have the Hard Conversation", short: "Something needs saying", mins: 30, e: 3,
  voice: "Plan it, pick a good time, talk about the behavior, not the person.",
  callouts: ["Write down three points. What happened, how it affects you, what you'd like.", "Sit side by side or at an angle, not face to face across a table.", "Lead with care: \"I'm bringing this up because this matters to me.\"", "Pick a good time. Not tired, not hungry, not in a rush."],
  steps: ["Write it out: the specific behavior, its effect on you, and what you'd like instead.", "Choose a private, calm time.", "Open: \"Can we talk about something? It's important to me.\"", "Use I-statements: \"When ___ happened, I felt ___. I'd like ___.\"", "Then listen. Ask: \"How do you see it?\"", "Agree on one next step. Check back in later."],
  shortcut: "Practice the first sentence out loud once. The opening is the hardest part.",
  avoid: ["Don't say \"you always\" or \"you never.\"", "Don't do it over text if it can be done in person or on a call."],
  sources: [["UN Ombudsman: Difficult conversation tips", "https://www.un.org/ombudsman/resources/tips/difficult-conversation"], ["Victoria Dept. of Education: Handling difficult conversations (PDF)", "https://www.education.vic.gov.au/hrweb/Documents/Handling-Difficult-Conversations-Tip-Sheet.pdf"]],
  m: { kw: ["talk to", "conversation", "confront", "tell them", "relationship"] }
},
{
  id: "boundary", grp: "eq", title: "Say No / Set a Boundary", short: "Too many asks, not enough you", mins: 10, e: 2,
  voice: "\"No\" is a complete sentence. Kind and clear beats long and guilty.",
  callouts: ["Kind, clear no. \"Thanks for asking. I can't this time.\"", "Your calendar is full for a reason. Protect it.", "Turn on Do Not Disturb. A boundary can be a setting.", "Rest is a valid plan."],
  steps: ["Notice the resentment. That's usually where a boundary is missing.", "Decide your line before the conversation.", "Say it simply: \"I'm not able to do that.\"", "Skip the long explanation. One reason is plenty, zero is fine.", "Offer an alternative only if you mean it: \"I can't Saturday, but I can call Sunday.\"", "Hold it if they push. Repeat the same sentence calmly."],
  shortcut: "Buy time: \"Let me check and get back to you.\" Then decide when you're not on the spot.",
  avoid: ["Don't over-apologize.", "Don't say yes now and resent it later."],
  sources: [["Psych Central: 14 ways to say no", "https://psychcentral.com/blog/building-healthy-boundaries-14-different-ways-to-say-no"], ["SkillsYouNeed: Protecting your boundaries", "https://www.skillsyouneed.com/rhubarb/protecting-your-boundaries.html"]],
  m: { head: ["overwhelmed"], kw: ["say no", "boundary", "boundaries", "too much", "too many asks", "people pleasing"] }
},
{
  id: "listen", grp: "eq", title: "Listen So People Feel Heard", short: "Someone needs to vent", mins: 15, e: 1,
  voice: "Your job isn't fixing. It's understanding. Fixing comes later, if they ask.",
  callouts: ["Listen with your whole attention. Turn toward them.", "Phone away, face down.", "Small signals: nods, \"mm-hm,\" \"go on.\"", "Reflect it back: \"So you felt ___ when ___?\""],
  steps: ["Put the phone away and face them.", "Let them finish. Count to two before you answer.", "Reflect: \"It sounds like you're really frustrated about ___.\"", "Ask open questions: \"What happened next?\" \"How are you doing with it?\"", "Ask before advising: \"Do you want ideas, or do you just need to vent?\"", "Thank them for telling you."],
  shortcut: "When stuck for words, repeat their last few words as a question. \"...and then she left?\" They'll keep going.",
  avoid: ["Don't one-up with your own story.", "Don't jump to solutions they didn't ask for."],
  sources: [["Barnard College: Active listening", "https://barnard.edu/active-listening"], ["HelpGuide: Active listening tips", "https://www.helpguide.org/relationships/communication/active-listening"]],
  m: { head: ["lonely"], kw: ["listen", "vent", "friend upset", "partner"] }
},
{
  id: "criticism", grp: "eq", title: "Take Criticism Without Spiraling", short: "Got feedback that stings", mins: 15, e: 2,
  voice: "Feedback is data about your work, not a ruling on your worth. Sort it, don't swallow it.",
  callouts: ["Breathe. Resist the first reaction.", "Write it down. Ask for a specific example.", "Thank them for taking the time.", "Sort it later: keep what's useful, toss what isn't."],
  steps: ["Pause before reacting. Breathe.", "Listen to the whole thing without defending yourself.", "Ask: \"Can you give me an example?\" or \"What would better look like?\"", "Thank them. It costs nothing and keeps the door open.", "Later, calm: what's true here? What's useful? What's just style or mood?", "Pick one thing to act on."],
  shortcut: "Say \"Let me think about that\" and leave the room with your dignity. Decide later.",
  avoid: ["Don't argue in the moment.", "Don't replay it at 2 a.m. Write it down and close the notebook."],
  sources: [["UN Ombudsman: Dealing with criticism constructively", "https://www.un.org/ombudsman/resources/tips/dealing-with-criticism"], ["Greatist: How to handle criticism", "https://greatist.com/happiness/how-handle-criticism-pro"]],
  m: { head: ["anxious"], kw: ["criticism", "feedback", "criticized", "review", "boss said"] }
},
{
  id: "support", grp: "eq", title: "Help a Friend in Crisis", short: "Someone you care about isn't OK", mins: 30, e: 2,
  voice: "You don't need perfect words. Showing up and asking directly is most of it.",
  callouts: ["Be with them. Sit beside them. Your presence matters.", "988 is call or text, 24/7, for them or for you.", "Small comforts: something to drink, a quiet place.", "Keep the door open. Check in again tomorrow."],
  steps: ["Ask how they're doing and really listen.", "Worried about suicide? Ask directly: \"Are you thinking about killing yourself?\" Asking doesn't put the idea there.", "Listen without judging. Don't argue them out of their feelings.", "Help them connect: call or text 988 together.", "If they're in immediate danger, call 911 and stay with them.", "Follow up the next day, and the day after."],
  shortcut: "Not sure what to say? \"I'm here. You don't have to go through this alone.\"",
  avoid: ["Don't promise to keep it secret if their life is at risk.", "Don't leave them alone if they're in danger."],
  sources: [["988 Lifeline: Help someone else", "https://988lifeline.org/help-someone-else/"], ["Utah 988: Help for someone else", "https://988.utah.gov/help-for-someone-else/"]],
  m: { kw: ["suicide", "crisis", "friend struggling", "struggling", "not okay", "depressed", "988"] }
}
);
/* new guides use "shortcut"; older ones use "cheese". Normalize. */
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
