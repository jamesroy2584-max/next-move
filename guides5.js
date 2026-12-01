/* Next Move field guides, part 5: outdoors. grp: "out" */
(() => {
const PARKS = ["America's State Parks: Find a state park", "https://www.stateparks.org/"];
const NPST = ["NPS: Trails and hiking", "https://www.nps.gov/subjects/trails/index.htm"];
const PASS = ["NPS: Entrance passes, including the free Access Pass", "https://www.nps.gov/planyourvisit/passes.htm"];
const TEN = ["NPS: The Ten Essentials", "https://www.nps.gov/articles/10essentials.htm"];
const BIBE = ["NPS Big Bend: Hike Smart", "https://www.nps.gov/bibe/planyourvisit/hike-smart.htm"];
const HEAT = ["National Weather Service: Heat safety", "https://www.weather.gov/safety/heat"];
const MSS = ["National MS Society: Exercise as Part of Everyday Life (PDF)", "https://nms2cdn.azureedge.net/cmssite/nationalmssociety/media/msnationalfiles/brochures/brochure-exercise-as-part-of-everyday-life.pdf"];
const SNK = ["CDC NIOSH: Venomous snakes", "https://www.cdc.gov/niosh/outdoor-workers/about/venomous-snakes.html"];
const TICK = ["CDC: Preventing Tick Bites", "https://www.cdc.gov/ticks/prevention/index.html"];
const TICK2 = ["CDC: What to Do After a Tick Bite", "https://www.cdc.gov/ticks/after-a-tick-bite/index.html"];
const CHIG = ["Texas A&M AgriLife Extension: Chiggers", "https://mytexas.ag.tamu.edu/publications/chiggers-identification-prevention-and-treatment/"];
const ANT = ["Texas A&M AgriLife Extension: Treating fire ant stings", "https://schoolipm.tamu.edu/2013/09/20/school-pest-news-volume-12-issue-6-september-2013/"];
const IVY = ["Poison Control: Poison ivy", "https://www.poison.org/articles/poison-ivy"];
const TADD = ["NWS: Turn Around Don't Drown", "https://www.weather.gov/ama/tadd"];
const TADD2 = ["NWS Tulsa: Turn Around Don't Drown", "https://www.weather.gov/tsa/hydro_tadd"];
const LTN = ["NWS: Lightning safety outdoors", "https://www.weather.gov/safety/lightning-outdoors"];
const HOG = ["USDA APHIS: Feral swine", "https://www.aphis.usda.gov/operational-wildlife-activities/feral-swine"];
const LNT = ["NPS: Leave No Trace Seven Principles", "https://www.nps.gov/articles/leave-no-trace-seven-principles.htm"];
const FIRE = ["Smokey Bear: Campfire safety", "https://smokeybear.com/en/prevention-how-tos/campfire-safety"];
const CAMP = ["Recreation.gov: Find and book campsites on public land", "https://www.recreation.gov/"];
const MERLIN = ["Cornell Lab: Merlin Bird ID (free app)", "https://www.merlinbirds.org/"];
const BINO = ["Best Binoculars for Birding: beginner guide", "https://bestbinocularsforbirdwatching.com/binoculars-for-beginner-birders/"];
const HUM = ["Audubon: Hummingbird feeding FAQs", "https://www.audubon.org/magazine/hummingbird-feeding-faqs"];
const BCAST = ["BirdCast: Live bird migration forecasts", "https://birdcast.info/"];
const HAWK = ["HawkCount: Hawk watch sites and counts", "https://www.hawkcount.org/"];
const EBIRD = ["eBird: Explore hotspots and species maps", "https://ebird.org/explore"];
const AUD = ["Audubon: Centers and chapters near you", "https://www.audubon.org/about/audubon-near-you"];
const NWR = ["USFWS: National Wildlife Refuge System", "https://www.fws.gov/program/national-wildlife-refuge-system"];
const DSP = ["DarkSky International: Dark Sky Places", "https://darksky.org/what-we-do/international-dark-sky-places/"];
const NSKY = ["NPS: Night skies", "https://www.nps.gov/subjects/nightskies/index.htm"];
const LPM = ["Light pollution map", "https://www.lightpollutionmap.info/"];
const FFD = ["Take Me Fishing: Free fishing days by state", "https://www.takemefishing.org/how-to-fish/when-to-fish/free-fishing-days/"];
const FLIC = ["Take Me Fishing: Get your fishing license", "https://www.takemefishing.org/get-your-fishing-license/"];
const WATER = ["Hydration table for day hikes", "https://www.yeti.com/blog/how-much-water-for-a-day-hike.html"];
const map = (label, q) => ["Map: " + label, "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q)];
const O = { head: ["fine", "bored"], loc: ["out"] };
window.GUIDES.push(
{
  id: "trail1", grp: "out", title: "Plan a Day Hike", short: "Pick a trail, check the park, tell someone", mins: 20, e: 1,
  voice: "The hike starts at the kitchen table. Ten minutes of planning beats two hours of regret.",
  callouts: ["Trail map: distance, time, and difficulty.", "Park hours, fees, and reservations checked.", "Weather check: heat, storms, flood watch.", "Text a friend your route and return time."],
  steps: ["Find a park: search your state's park system, or the national park and forest sites, for trails near you.", "Pick a trail under your comfort distance. Park maps list miles, time, and difficulty.", "Check the park's page for hours, entry fees, and whether busy days need a reservation.", "Check the forecast the night before: heat, thunderstorms, and flood watches.", "Check park alerts for closures and fire restrictions.", "Pack the night before (see Day Pack guide).", "Text someone the park, the trail, and the time you'll be back."],
  shortcut: "Going more than twice a year? Most state park systems sell a yearly pass that pays for itself in a few visits. Ask about disability discounts too.",
  avoid: ["Don't pick a trail by the photo. Pick it by miles and shade.", "Don't skip the text to a friend. It's what starts a search if things go wrong."],
  sources: [PARKS, NPST, PASS],
  m: { ...O, kw: ["hike", "hiking", "trail", "state park", "national park", "day pass", "outdoors", "plan"] }
},
{
  id: "trailpack", grp: "out", title: "Day Pack: The Ten Essentials", short: "What to carry on every hike", mins: 15, e: 1,
  voice: "You carry it a hundred times for the one time you need it. That's the deal.",
  callouts: ["Water and salty snacks: more than you think.", "Map, charged phone, small power bank.", "Hat, sunglasses, sunscreen.", "First aid, headlamp, whistle, knife."],
  steps: ["Navigation: trail map (paper or downloaded) and a charged phone.", "Sun: hat, sunglasses, sunscreen.", "Extra layer: light rain shell or jacket.", "Light: headlamp, even on a day hike.", "First aid kit, plus your own meds.", "Fire: lighter or matches, for emergencies only.", "Repair: knife or multi-tool, a little duct tape.", "Food and water: more than you expect to need.", "Emergency shelter: a foil space blanket weighs almost nothing.", "Put it all in one bag that lives by the door."],
  shortcut: "Keep the pack packed. After a hike, refill water and snacks and hang it back up. Next time, you just grab it.",
  avoid: ["Don't count on cell signal. Download the map before you go.", "Don't leave the headlamp home because it's \"just a short one.\""],
  sources: [TEN],
  m: { ...O, loc: ["home", "out"], kw: ["pack", "backpack", "gear", "ten essentials", "hike", "what to bring"] }
},
{
  id: "trailheat", grp: "out", title: "Hiking in the Heat", short: "Hot day, still want to go", mins: 15, e: 1,
  voice: "Heat doesn't care how tough you are. Hike smart, not proud.",
  callouts: ["Start at sunrise. Done by late morning.", "Water plus salty snacks, sipped often.", "Shade breaks before you need them.", "Wet bandana or cooling towel on the neck."],
  steps: ["Check the heat index, not just the temperature. Humidity makes it feel hotter and slows sweat cooling.", "Go early. Avoid the hottest hours, roughly 10 a.m. to 4 p.m.", "Pick shady trails along creeks or under trees.", "Carry plenty: about half a liter per hour is a baseline, and more in heat.", "Drink when thirsty, and eat salty snacks too. Water alone isn't enough on long hot hikes.", "Rest in shade every 30 to 45 minutes. Wet a bandana and wear it on your neck.", "Turn back at the first sign of headache, nausea, dizziness, or cramps. Then read the Overheating guide."],
  shortcut: "If heat makes your symptoms worse (MS and some other conditions do this), cool drinks, a cooling collar, and early starts help a lot. Heat symptoms usually fade as you cool down.",
  avoid: ["Don't hike desert or open trails at midday in summer.", "Don't wait for thirst to get bad. In dry air, sweat evaporates so fast you don't notice it."],
  sources: [HEAT, BIBE, MSS, WATER],
  m: { ...O, kw: ["heat", "hot", "summer", "hike", "water", "hydration", "heat index", "ms"] }
},
{
  id: "trailpace", grp: "out", title: "Hike at Your Own Pace", short: "Low energy, pain, or a cane", mins: 20, e: 1,
  voice: "Nobody's grading you. A short walk you finish beats a long one you limp out of.",
  callouts: ["Short loop near the parking lot.", "Cane or two trekking poles.", "Bench breaks: sit before you're tired.", "Halfway rule: turn back at half your energy."],
  steps: ["Pick a short, flat loop near the parking lot. Park maps mark easy trails.", "Use a cane or two trekking poles. They help on uneven ground and downhill.", "Set a turnaround time before you start, and keep it.", "Halfway rule: when half your energy is gone, you're at the turnaround point.", "Sit before you're tired, not after.", "Stop to look. Birding and photos are rest that counts as hiking.", "Bring someone if you can, and say how you're doing out loud."],
  shortcut: "Many parks have paved or flat trails; ask the front desk for the flattest one. Permanent disability? The free lifetime Access Pass covers entry to national parks and federal lands, and many state park systems have their own disability discount.",
  avoid: ["Don't push to the end of the trail out of pride.", "Don't skip the poles on downhills. Most falls happen going down."],
  sources: [MSS, PASS, PARKS],
  m: { ...O, head: ["tired", "fine"], kw: ["hike", "cane", "pace", "low energy", "disability", "easy trail", "slow", "pain", "accessible"] }
},
{
  id: "trailsnake", grp: "out", title: "Venomous Snakes: Know the Types", short: "Which ones to worry about", mins: 10, e: 1,
  voice: "In the U.S., more people die from lightning than snakebite. Respect, not panic.",
  callouts: ["Rattlesnakes: rattle, blocky head, many patterns.", "Copperhead: tan with hourglass bands.", "Cottonmouth: dark, heavy, near water, white mouth.", "Coral snake: red, yellow, black rings. Red touches yellow."],
  steps: ["Find out which ones live near you: your state wildlife agency's website lists them. Most states have one to a few kinds.", "Rattlesnakes: found in most of the lower 48. Blocky head, and usually a rattle.", "Copperheads: tan or pinkish with darker hourglass bands, mostly in the East and South. Bites are rarely fatal.", "Cottonmouths: dark and heavy-bodied, near swamps, ponds, and slow water in the Southeast.", "Coral snakes: red, yellow, and black rings all the way around, in the far South. Red touching yellow means coral snake.", "Watch where you put hands and feet. Look over logs before stepping across. Use a light at night, even in your yard.", "See a snake? Freeze, find it, then back away slowly. Let it leave."],
  shortcut: "You don't have to identify it. Treat every snake as venomous and give it a big space. If bitten, call 911 and open the Snakebite guide.",
  avoid: ["Don't try to kill or catch it. That's when most bites happen.", "Don't trust the rhyme alone. Just leave all snakes alone."],
  sources: [SNK],
  m: { ...O, kw: ["snake", "rattlesnake", "copperhead", "cottonmouth", "water moccasin", "coral snake", "venomous"] }
},
{
  id: "trailbugs", grp: "out", title: "Ticks, Chiggers, Fire Ants", short: "Bugs that bite back", mins: 15, e: 1,
  voice: "The small stuff causes more misery than anything with teeth.",
  callouts: ["Long pants tucked into boots.", "Repellent on skin, permethrin on clothes.", "Fire ant mound: walk around it.", "Tick check after: hairline, waist, behind knees."],
  steps: ["Wear long, loose, tightly woven pants tucked into boots.", "Use EPA-registered repellent on skin, like DEET or picaridin.", "Treat clothes and boots with permethrin. It lasts through several washes.", "Walk the center of the trail. Don't sit on the ground.", "Fire ant mounds: step around. If they get on you, brush them off fast with your hand or a cloth. Water doesn't work.", "At home: clothes in the dryer on high for 10 minutes. Warm soapy shower and scrub.", "Tick check: hair, ears, armpits, waist, behind knees.", "Tick attached? Grab it close to the skin with tweezers and pull with steady pressure. No twisting."],
  shortcut: "Shower within a few hours and scrub with a washcloth. It knocks off chiggers before they bite down.",
  avoid: ["Don't burn ticks or smother them in petroleum jelly or nail polish.", "Fire ant stings plus trouble breathing or face swelling: call 911."],
  sources: [TICK, TICK2, CHIG, ANT],
  m: { ...O, kw: ["tick", "chigger", "fire ant", "bugs", "bites", "mosquito", "repellent", "itch"] }
},
{
  id: "trailplants", grp: "out", title: "Poison Ivy & Prickly Stuff", short: "Itchy, stinging, stabbing plants", mins: 10, e: 1,
  voice: "Leaves of three, let it be. The old rhyme still works.",
  callouts: ["Poison ivy: three leaves, vine or shrub.", "Prickly pear: big spines and tiny hair-like ones.", "Long sleeves and gloves for brushy trails.", "Wash skin and clothes right after contact."],
  steps: ["Learn poison ivy: groups of three leaves, as a vine or small shrub. Red in fall.", "Stay on trail and wear long sleeves in brushy areas.", "Touched it? Wash with soap and water soon. The oil spreads.", "Bag those clothes. Wash them separately.", "Cactus spines: pull big ones with tweezers. Use tape to lift tiny ones.", "Most ivy rashes can be handled at home. Severe rash, face or eyes, or trouble breathing: see a doctor."],
  shortcut: "Wipe your boots, poles, and dog too. The oil stays on gear and re-exposes you days later.",
  avoid: ["Don't burn poison ivy. The smoke can hurt your lungs.", "Don't rub your eyes until you've washed your hands."],
  sources: [IVY],
  m: { ...O, kw: ["poison ivy", "rash", "cactus", "plants", "itch", "thorns"] }
},
{
  id: "trailflood", grp: "out", title: "Flash Floods & Creek Crossings", short: "Rain, rising water, low crossings", mins: 10, e: 1,
  voice: "Flash floods happen almost everywhere. The water can come from storms you can't even see.",
  callouts: ["Flood watch? Pick a different day.", "Low-water crossing: turn around.", "Six inches moving can knock you down.", "Climb to high ground, away from the creek."],
  steps: ["Check for flood watches before you go, including upstream areas.", "Canyons and creek trails are the riskiest during storms.", "Rising water, muddy water, or a roar upstream? Climb to high ground now.", "Don't cross moving water. Six inches can knock an adult down.", "Driving: most cars lose control in six inches. Pickups and SUVs can be swept off in 18 to 24 inches.", "If you must walk in water, pick still water and test the ground with a stick.", "Wait it out. Creeks often drop within hours."],
  shortcut: "Turn around, don't drown. That's the whole guide in four words.",
  avoid: ["Don't drive into a flooded low-water crossing, even a familiar one.", "Don't camp in a dry creek bed."],
  sources: [TADD, TADD2],
  m: { ...O, loc: ["out", "car"], kw: ["flood", "flash flood", "creek", "crossing", "rain", "storm", "water"] }
},
{
  id: "trailstorm", grp: "out", title: "Lightning on the Trail", short: "Thunder while you're out", mins: 5, e: 1,
  voice: "If you can hear thunder, you're close enough to be hit.",
  callouts: ["Hear thunder: head to the car now.", "Car or real building: safe.", "Tents and picnic shelters: not safe.", "Off ridges, away from lone trees and water."],
  steps: ["Check the forecast. A high chance of storms means pick another day.", "Hear thunder? Go to your car or a real building now.", "Tents, open shelters, and pavilions are not safe.", "Can't reach safety? Get off hilltops and ridges.", "Stay away from tall lone trees, metal fences, and water.", "Spread a group out.", "Wait 30 minutes after the last thunder before going back out."],
  shortcut: "In hot months, storms often build in the afternoon. Start early and be done by noon.",
  avoid: ["Don't shelter under a lone tree.", "Don't head back out after the first quiet minute."],
  sources: [LTN],
  m: { ...O, kw: ["lightning", "thunder", "storm", "weather", "hike"] }
},
{
  id: "trailwild", grp: "out", title: "Hogs, Gators & Other Locals", short: "Wildlife on the trail", mins: 10, e: 2,
  voice: "Most animals want you gone more than you want them gone. Give them the exit.",
  callouts: ["Wild hogs: give space, get up high if charged.", "Alligator: back away slowly. A hiss means too close.", "Coyote: stand tall, make noise.", "Dog on a short leash, always."],
  steps: ["Read the park's wildlife notes before you go. They say what's around and what to do.", "Wild hogs: give them a wide space. Don't corner them or get between adults and piglets.", "If hogs charge, get up high: a tree, a rock, a vehicle. If you can't, move away and stay on your feet.", "Alligators live in Southeast and Gulf Coast waters. Stay well back from the bank. If one hisses, you're too close. Back away slowly.", "Coyotes: stand tall, wave your arms, make noise, back away.", "Keep dogs leashed and close. Hogs and gators both go after dogs.", "For mountain lions and bears, see their Survival guides."],
  shortcut: "Make normal noise as you hike, like talking or tapping your poles. Surprised animals cause most trouble.",
  avoid: ["Never feed wildlife. It's against park rules and teaches them to approach people.", "Don't swim or wade where alligators are posted."],
  sources: [HOG, LNT],
  m: { ...O, kw: ["hog", "feral hog", "pig", "alligator", "gator", "coyote", "wildlife", "animals"] }
},
{
  id: "trailmap", grp: "out", title: "Stay Found: Maps & Blazes", short: "Don't lose the trail", mins: 15, e: 1,
  voice: "Getting lost happens slowly, then all at once. Stay found and you never need the Lost guide.",
  callouts: ["Trailhead map: take a photo of it.", "Trail blazes and markers: watch for the next one.", "Offline map with your blue dot.", "Look back at junctions so you know the way home."],
  steps: ["Download the park map before you leave. Signal is spotty.", "Photograph the trailhead map too.", "Note the trail color or name and follow its markers.", "No marker for a few minutes? Go back to the last one.", "At every junction, stop and look back. That's what the return trip looks like.", "Check your blue dot on the map every 15 minutes or so.", "Save battery: low brightness, airplane mode between checks."],
  shortcut: "Set a turnaround time on your phone alarm. When it goes off, you turn around, wherever you are.",
  avoid: ["Don't follow faint side paths. They're often animal trails.", "Don't wait until dark to notice your phone battery is at 10%."],
  sources: [TEN],
  m: { ...O, kw: ["map", "lost", "navigation", "trail markers", "blazes", "gps", "hike"] }
},
{
  id: "lnt", grp: "out", title: "Leave No Trace", short: "Leave it better than you found it", mins: 5, e: 1,
  voice: "Seven rules, one idea: the next person should never know you were there.",
  callouts: ["Pack it in, pack it out.", "Stay on the trail and durable ground.", "Leave rocks, plants, and artifacts.", "Fire only in rings, when allowed."],
  steps: ["Plan ahead: know the park rules.", "Stay on the trail and durable surfaces like rock and gravel.", "Pack out all trash, including food scraps and peels.", "No bathroom? Dig a hole 6 to 8 inches deep, at least 200 feet from water and trail.", "Leave rocks, flowers, and artifacts where they are. Photograph them.", "Campfires only in fire rings, and never during a burn ban.", "Keep wildlife wild: never feed animals.", "Keep noise down. Others came for quiet too."],
  shortcut: "Bring one extra trash bag and pick up one piece of litter on the way out. Easy good deed.",
  avoid: ["Don't build rock stacks or move rocks in creeks.", "Don't toss \"natural\" food scraps. They feed animals and attract them."],
  sources: [LNT, FIRE],
  m: { ...O, kw: ["leave no trace", "trash", "rules", "etiquette", "camping", "outdoors"] }
},
{
  id: "camp1", grp: "out", title: "First Night at a State Park", short: "Easy car camping", mins: 45, e: 2,
  voice: "Car camping is camping on easy mode. That's the right mode to start with.",
  callouts: ["Campsite booked online, near restrooms.", "Tent set up in daylight.", "Food locked in the car at night.", "Headlamp, chair, layers."],
  steps: ["Book a developed campsite with water and electric, near the restrooms.", "Practice setting up the tent in your yard first.", "Arrive with 2 hours of daylight left.", "Set up the tent on flat ground, away from low spots that flood.", "Ask at headquarters about burn bans before any fire.", "Fires only in the ring or grill. Never leave one unattended.", "Lock food and trash in the car at night. Raccoons are smart.", "Bring more layers than you think. Nights can get a lot colder than the afternoon."],
  shortcut: "New to it? Many state park systems run beginner camping workshops with gear provided. Search your state parks site for \"learn to camp.\"",
  avoid: ["Don't leave food out, even for a minute.", "Don't pitch the tent under dead branches."],
  sources: [PARKS, CAMP, FIRE],
  m: { ...O, kw: ["camping", "camp", "tent", "state park", "campfire", "overnight"] }
},
{
  id: "bird1", grp: "out", title: "Birding 1: Start Birdwatching", short: "Binoculars, morning, patience", mins: 30, e: 1,
  voice: "Birding is hiking with an excuse to stand still. Best hobby for a low-energy day.",
  callouts: ["8x42 binoculars: the standard starter size.", "Free bird ID app: by photo or by sound.", "Early morning: birds are busiest.", "Sit still near water or a tree line."],
  steps: ["Get 8x42 binoculars. That size is the most common recommendation for beginners.", "Practice: find a bird with your eyes first, then lift the binoculars without looking away.", "Get a free bird ID app (link below). It can identify birds by photo or by sound.", "Go in the first two hours after sunrise.", "Find edges: where woods meet a field, or near water.", "Sit or stand still for 10 minutes. Birds come back once you stop moving.", "Keep a simple list of what you see, and where."],
  shortcut: "Use the app's sound ID first. You'll hear five birds for every one you see.",
  avoid: ["Don't chase birds. Let them come to you.", "Don't play bird calls loudly in nesting season. It stresses them."],
  sources: [MERLIN, BINO],
  m: { ...O, head: ["fine", "bored", "tired"], kw: ["bird", "birds", "birding", "birdwatching", "binoculars", "hobby"] }
},
{
  id: "bird2", grp: "out", title: "Birding 2: Name That Bird", short: "How to ID what you saw", mins: 20, e: 1,
  voice: "Don't stare at the color. Look at size, shape, and what it's doing.",
  callouts: ["Size: compare to a sparrow, robin, or crow.", "Shape: beak, tail, wings.", "Field marks: wing bars, eye lines, patches.", "Behavior and habitat: where and how it moves."],
  steps: ["Size first: sparrow-sized, robin-sized, or crow-sized?", "Shape: thick seed beak or thin bug beak? Long tail or short?", "Field marks: wing bars, eye rings, stripes, and color patches.", "Behavior: hopping, creeping up trees, hovering, flicking its tail?", "Habitat: water, grass, woods, or city?", "Sound: record it with the app.", "Check the app's suggestions against what you saw. Rule out birds that don't live here this season."],
  shortcut: "Snap a blurry phone photo through your binoculars. Even a bad photo is enough for the app to check.",
  avoid: ["Don't assume a rare bird. A common bird looking odd is far more likely.", "Don't walk closer for a better look. You'll just flush it."],
  sources: [MERLIN],
  m: { ...O, kw: ["bird", "identify", "bird id", "what bird", "birding"] }
},
{
  id: "bird3", grp: "out", title: "Birding 3: Backyard Birds", short: "Feeders, water, hummingbirds", mins: 30, e: 1,
  voice: "Bring the birds to you. Birding from a porch chair counts.",
  callouts: ["Seed feeder near cover, not out in the open.", "Shallow birdbath, changed often.", "Hummingbird feeder: 1 part sugar, 4 parts water.", "Native shrubs for food and cover."],
  steps: ["Hang a seed feeder near shrubs or trees, so birds have cover to dart into.", "Add a shallow birdbath. Change the water every few days. Birds use water even more than seed.", "Hummingbirds: mix 1/4 cup white sugar into 1 cup water. No dye, no honey.", "Put hummingbird feeders up about two weeks before hummingbirds usually arrive where you live. A local bird club or eBird's maps will tell you when.", "Clean hummingbird feeders often, and more often in heat.", "Plant native shrubs and flowers for food and cover.", "Leave feeders up until 2 weeks after the last hummingbird. They won't stop migrating because of it."],
  shortcut: "Put a chair by the window and the feeder outside it. Morning coffee becomes a birding session.",
  avoid: ["Don't use honey, brown sugar, or red dye in nectar.", "Don't let feeders get moldy. Dirty feeders spread disease."],
  sources: [HUM, EBIRD],
  m: { ...O, loc: ["home"], kw: ["bird feeder", "hummingbird", "backyard", "birdbath", "birds", "nectar"] }
},
{
  id: "bird4", grp: "out", title: "Birding 4: The Migration Calendar", short: "When the big shows happen", mins: 10, e: 1,
  voice: "Billions of birds move over North America twice a year. Learn the schedule and you'll see things you didn't know lived here.",
  callouts: ["Spring, March to May: songbirds in bright colors.", "Fall, August to November: hawks and huge flocks.", "Winter: ducks, geese, and cranes.", "Forecast maps show big nights ahead."],
  steps: ["Spring, March to May: songbirds head north. In much of the U.S., late April to mid-May is the peak.", "Fall, August to November: the same birds head south, plus big hawk flights. September is peak hawk season in many places.", "Winter: ducks, geese, and cranes gather on lakes, marshes, and fields.", "Check BirdCast for live migration forecasts. A big night means a good morning.", "In spring, rain or a front after a big night can drop tired birds into parks, called a \"fallout.\"", "Find a hawk watch near you on HawkCount. Volunteers count all fall and are happy to point things out.", "Put your area's peak weeks on your calendar now."],
  shortcut: "On a high-migration forecast night, go to the nearest park with trees and water the next morning. That's the whole trick.",
  avoid: ["Don't skip fall. It's quieter but just as big.", "Don't go at midday. Mornings are best, even in migration."],
  sources: [BCAST, HAWK, EBIRD],
  m: { ...O, kw: ["migration", "birds", "spring", "fall", "hawks", "hawk watch", "cranes", "warbler", "birdcast"] }
},
{
  id: "bird5", grp: "out", title: "Birding 5: Where to Bird Near You", short: "Find the hotspots", mins: 15, e: 1,
  voice: "There's a good birding spot closer than you think. Somebody has already logged it.",
  callouts: ["eBird hotspot map: pins near you.", "Water plus trees: best bet.", "Wildlife refuges: built for this.", "Local bird club walks: free guides."],
  steps: ["Open eBird's Explore, then Hotspots. Every pin is a spot other birders use, with recent sightings.", "Pick one within 30 minutes that shows lots of species.", "Water plus trees is the best combination: lakes, rivers, marsh edges, and city parks with ponds.", "National wildlife refuges are built for birds and usually have flat trails and drive-through loops. Good for low-energy days.", "Find your local Audubon chapter or bird club. Most run free beginner walks.", "Ask at any park front desk for their bird list.", "Keep a list of what you see in Merlin or eBird. It's fun to watch it grow."],
  shortcut: "A great local spot you visit 10 times beats a famous one you visit once.",
  avoid: ["Don't drive 4 hours on a low-energy day. Save the big trips for good weeks.", "Don't forget bug spray near water."],
  sources: [EBIRD, AUD, NWR, MERLIN],
  m: { ...O, kw: ["birding", "where", "hotspot", "near me", "refuge", "audubon", "ebird", "birds"] }
},
{
  id: "stars", grp: "out", title: "Stargazing: See the Milky Way", short: "Find dark sky near you", mins: 60, e: 1,
  voice: "Lie back. The universe does the work. Ideal low-energy outdoor activity.",
  callouts: ["Dark spot, far from city lights.", "Red light only. Let your eyes adjust.", "Reclining chair and a blanket.", "Moon calendar: go near the new moon."],
  steps: ["Find dark sky near you: a light pollution map shows the darkest areas, and DarkSky International lists certified Dark Sky Parks.", "Many state and national parks are dark enough even without the label.", "Go near the new moon. A bright moon hides faint stars.", "Check that the park allows night use, or book a campsite.", "Bring a reclining chair or pad, a blanket, and layers.", "Use red light only. Give your eyes 20 to 30 minutes to adjust.", "Use a free star chart app, then put the phone away. Many parks and astronomy clubs run free star parties."],
  shortcut: "No telescope needed. Binoculars show moon craters and many more stars.",
  avoid: ["Don't check your phone at full brightness. It resets your night vision.", "Don't wander off trail in the dark. Snakes are active on warm nights."],
  sources: [DSP, LPM, NSKY],
  m: { ...O, kw: ["stars", "stargazing", "night sky", "milky way", "dark sky", "astronomy"] }
},
{
  id: "fish1", grp: "out", title: "First Fishing Trip", short: "License, gear, a quiet bank", mins: 60, e: 1,
  voice: "Fishing is sitting by water with a reason. The fish are optional.",
  callouts: ["License: buy it online in minutes.", "Simple rod, hook, bobber, and worms.", "Chair, hat, water, shade.", "Size and catch limits still apply."],
  steps: ["Licenses: most states require one for adults. Your state wildlife agency sells them online, usually by the day or year. Some states discount or waive them for disability, seniors, or veterans.", "Free fishing days: nearly every state has at least one each year when nobody needs a license. Take Me Fishing lists them by state.", "Some states also let you fish in state parks without a license. Check before you go.", "Gear: a basic rod and reel, small hooks, a bobber, and worms or crickets.", "Pick a shady spot near weeds, docks, or fallen trees. Fish hide there.", "Bait the hook, cast a short way, and watch the bobber. When it dips, lift the rod tip.", "Check the size and catch limits before keeping anything."],
  shortcut: "Start with a park lake or pier on a weekday morning. Quiet water and a restroom nearby.",
  avoid: ["Don't fish near swimmers or posted alligator areas.", "Don't leave fishing line behind. It tangles and kills birds."],
  sources: [FLIC, FFD],
  m: { ...O, kw: ["fishing", "fish", "license", "state park", "pier", "lake", "free fishing day"] }
}
);
})();
