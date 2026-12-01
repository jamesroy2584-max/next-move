/* Next Move field guides, part 8: Halloween. grp "hal". */
(() => {
const FDA = ["FDA: Halloween safety tips for costumes, candy, and contact lenses", "https://www.fda.gov/consumers/consumer-updates/halloween-safety-tips-costumes-candy-and-colored-contact-lenses"];
const FDAC = ["FDA: Decorative contact lenses for Halloween and more", "https://www.fda.gov/medical-devices/contact-lenses/decorative-contact-lenses-halloween-and-more"];
const FDAM = ["FDA: Novelty makeup", "https://www.fda.gov/cosmetics/cosmetic-products/novelty-makeup"];
const FDAF = ["FDA: Halloween food safety tips for parents", "https://www.fda.gov/food/buy-store-serve-safe-food/halloween-food-safety-tips-parents"];
const FDAB = ["FDA: Serving up safe buffets", "https://www.fda.gov/food/buy-store-serve-safe-food/serving-safe-buffets"];
const USDA = ["USDA: Don't let bacteria crash your party", "https://www.usda.gov/about-usda/news/blog/dont-let-bacteria-crash-your-party"];
const NFPA = ["NFPA: Halloween fire safety", "https://www.nfpa.org/Education-and-Research/Home-Fire-Safety/Halloween"];
const CPSC = ["CPSC: Keep hazards from haunting your Halloween", "https://www.cpsc.gov/Newsroom/News-Releases/2023/CPSC-Offers-Safety-Tips-to-Keep-Hazards-from-Haunting-Your-Halloween"];
const FARE = ["FARE: Non-food treats for kids with food allergies", "https://www.foodallergy.org/resources/about-teal-pumpkin-project"];
const IPC = ["Iowa Poison Control: Halloween safety (dry ice, glow sticks)", "https://www.iowapoison.org/prevention/seasonal-hazards/fall-safety/halloween-safety"];
const ICE = ["Nippon Sanso: Consumer dry ice and fog", "https://dryice.us.nipponsanso.com/consumer-dry-ice/"];
const EPI = ["Epilepsy Foundation: Photosensitivity and seizures", "https://www.epilepsy.com/stories/shedding-light-photosensitivity-one-epilepsys-most-complex-conditions-0"];
const EPIH = ["Epilepsy Foundation: Celebrating Halloween while managing seizures", "https://www.epilepsy.com/stories/celebrating-halloween-while-managing-seizures"];
const NMSS = ["National MS Society: Temperature control", "https://www.nationalmssociety.org/news-and-magazine/momentum-magazine/living-well/acing-temperature-control"];
const VAC = ["VA MS Center: Keep cool, MS and heat tolerance", "https://www.va.gov/MS/LEARN_ABOUT_MULTIPLE_SCLEROSIS/Keep_Cool_Multiple_Sclerosis_and_Heat_Tolerance.asp"];
const VAB = ["VA MS Center: How to beat the heat", "https://www.va.gov/MS/Veterans/complementary_and_alternative_medicine/How_to_Beat_the_Heat.asp"];
const FOAM = ["Punished Props: Foamsmith armor basics (PDF)", "https://www.punishedprops.com/wp-content/uploads/2020/07/foamsmith_1_armor_bill_doran.pdf"];
const FOAM2 = ["Cosplay Advice: EVA foam FAQ", "https://cosplayadvice.com/how-to-use-eva-foam-for-cosplay-faq/"];
const SKIN = ["Island Dermatology: Preventing a Halloween makeup skin reaction", "https://islanddermatology.net/2026/10/26/halloween-skin-safety-how-to-prevent-a-halloween-makeup-skin-reaction/"];
const SKIN2 = ["Dermal Guide: Halloween makeup skin safety", "https://dermalguide.com/articles/halloween-makeup-skin-safety/"];
const CANE = ["Mayo Clinic: Choosing and using a cane", "https://www.mayoclinic.org/healthy-lifestyle/healthy-aging/in-depth/canes/art-20548206"];
const CANE2 = ["MedlinePlus: Using a cane", "https://medlineplus.gov/ency/patientinstructions/000343.htm"];
const HAL = (o) => ({ head: ["bored", "fine", "cantstart"], loc: ["home"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "halloween", "spooky", "october"])] });

window.GUIDES.push(
{
  id: "halplan", grp: "hal", title: "Halloween Game Plan", short: "Six weeks out to the day after", mins: 15, e: 1,
  voice: "The best Halloweens are planned in September and enjoyed in October.",
  callouts: ["Calendar: start six weeks out.", "Costume sketched first.", "Supplies and decor boxed up.", "Rest day booked after."],
  steps: [
    "Pick your Halloween. Hosting, going out, handing out candy, or a yard haunt. Two is plenty. All four is a second job.",
    "6 weeks out: pick the costume and sketch it. See Design a Costume That Reads.",
    "4 to 6 weeks: order supplies and start building, 20 to 30 minutes a session. Foam and paint need days to cure.",
    "4 weeks: set the party date and send invites. Weekends fill fast.",
    "3 weeks: put up decor and the yard haunt. Test every light and cord now, not on the night.",
    "10 days: patch-test any makeup, glue, or fake blood on your arm.",
    "1 week: dress rehearsal. Wear the full costume for 30 minutes, sit, walk, use the bathroom. Fix what bugs you.",
    "3 days: buy candy, non-food treats, and party food.",
    "Day before: charge everything, lay out the costume, fill the cooler. Day after: nothing scheduled.",
    "The Dates tab can hand you each of these steps on the right day."
  ],
  shortcut: "Put the whole plan on your calendar once from the Dates tab. Then just do whatever today's reminder says.",
  avoid: ["Don't start the costume the week of. Glue and paint cure on their own schedule, not yours.", "Don't plan the party for the night after a big event. You'll be running on fumes."],
  sources: [NFPA, CPSC],
  m: HAL({ head: ["overwhelmed", "scattered", "fine", "cantstart"], kw: ["plan", "timeline", "schedule", "countdown", "checklist", "halloween plan"] })
},
{
  id: "halcos", grp: "hal", title: "Design a Costume That Reads", short: "Recognizable from across the room", mins: 30, e: 2,
  voice: "If people have to ask what you are, the costume needs one bolder choice.",
  callouts: ["Silhouette first.", "Three colors, max.", "One hero detail.", "Comfort check: sit, walk, pee."],
  steps: [
    "Start with a type, not a famous character: wizard, vampire, ghost, pirate, mad scientist, scarecrow, robot, plague doctor. Types are cheaper, easier, and nobody nitpicks.",
    "Silhouette first. Squint at your sketch. Is the outline recognizable? A tall hat, a cape, a big collar, or wide shoulders do most of the work.",
    "Pick three colors: one main, one accent, one dark. More than that turns to mud in dim light.",
    "Choose one hero detail and spend your effort there: a staff, a mask, a prop, glowing eyes. Everything else can be thrift-store basic.",
    "Build from clothes you already own. A black outfit plus a cape and makeup is half the costumes on earth.",
    "Weather check: an outdoor October night can be 85 or 45. Plan layers you can take off.",
    "Comfort check before you commit: can you sit, walk with the cane, see your feet, drink, and use the bathroom?",
    "Write it down: a quick sketch, a parts list, and what you're buying versus making."
  ],
  shortcut: "Thrift-store base outfit plus one great hat or prop. The hat does more for the costume than a $60 bag costume.",
  avoid: ["Don't cover your whole face with a hard mask. Makeup or a hat sees better and breathes better.", "Don't pick a costume built around something trailing on the floor. Trip hazard, fire hazard, and it'll get stepped on."],
  sources: [FDA, NFPA],
  m: HAL({ kw: ["costume", "costume idea", "design", "what to be", "dress up", "cosplay", "outfit"] })
},
{
  id: "halcraft", grp: "hal", title: "Costume Crafting 101", short: "Foam, cardboard, glue, paint", mins: 45, e: 2,
  voice: "A craft knife, contact cement, and patience build most props you've ever admired.",
  callouts: ["Paper pattern first.", "Fresh blade, cut on a mat.", "Contact cement both sides, wait.", "Seal, then paint."],
  steps: [
    "Kit: EVA foam floor mats or craft sheets, a craft knife with spare blades, a cutting mat, contact cement, a hot glue gun, Velcro, elastic, and acrylic paint.",
    "Make a paper or poster-board pattern first. Tape it to yourself and check the fit before you cut foam.",
    "Cut with a fresh blade, held straight up, in a few light passes. A dull blade tears foam. Snap off or swap blades often.",
    "Contact cement: thin coat on BOTH edges, wait until it's tacky (about 5 to 15 minutes), then press together. It grabs instantly, so line it up first.",
    "Ventilation matters. Use it outside or with a window open and a fan pulling air out. A respirator rated for organic vapors is the real protection.",
    "Heat gun (optional): warms foam so it bends and holds a curve. Keep it moving, keep fingers off the hot nozzle, and set it down on a stand.",
    "Cardboard is fine too. Layer it, hot glue it, and coat it with a mix of white glue and water to stiffen it.",
    "Seal foam before painting (flexible primer or a few coats of white glue mix), then paint. Dry-brush a lighter color on the edges to make it look real.",
    "Attach with elastic, Velcro, or straps to clothes you already own. Nothing glued to skin.",
    "Low energy: work sitting down, 20 minutes a session, and leave pieces drying overnight between steps."
  ],
  shortcut: "Buy one sheet of foam and make the hero piece only. A great collar or crown beats a whole mediocre armor set.",
  avoid: ["Don't use contact cement in a closed room. The fumes are strong and flammable.", "Don't cut toward your other hand. Ever.", "Don't use a heat gun near the fabric you're wearing."],
  sources: [FOAM, FOAM2],
  m: HAL({ kw: ["craft", "crafting", "foam", "eva foam", "cardboard", "prop", "armor", "build costume", "glue", "contact cement", "heat gun", "diy costume"] })
},
{
  id: "halcane", grp: "hal", title: "Make Your Cane Part of the Costume", short: "Your mobility aid, but make it spooky", mins: 20, e: 1,
  voice: "Some of the best costumes ever made came with a walking stick. Yours is already built in.",
  callouts: ["Pick a character who'd carry one.", "Light topper, below the handle.", "Grip and height untouched.", "Reflective tape near the tip."],
  steps: [
    "Pick a costume where the cane belongs: wizard staff, gentleman vampire, plague doctor, ringmaster, shepherd, wandering old sage, reaper, steampunk explorer, top-hat magician.",
    "Leave the business end alone. Keep the rubber tip, the grip, and the height exactly as they are. The top should still land at your wrist crease with your arm hanging loose.",
    "Check the rubber tip first. If it's worn smooth, replace it before a long night on unfamiliar ground.",
    "Decorate the shaft: wrap ribbon, faux vines, or paper tape spirals. Use washi tape or painter's tape so it peels off clean.",
    "Add a topper only if it's light: a foam crystal, a foam skull, a small LED light. Attach below the handle so your grip doesn't change, and keep it under a few ounces.",
    "Add reflective tape near the bottom. Cars see it and so does anyone walking behind you.",
    "Practice with it for 10 minutes at home, especially stairs and curbs.",
    "If you're carrying a bag of candy too, use a crossbody bag. Keep your cane hand free."
  ],
  shortcut: "Wizard. A thrift-store robe, a pointy hat, ribbon wrapped around the cane, and an LED crystal. Done in an hour, and the cane is the hero piece.",
  avoid: ["Don't add top weight. It changes your balance and how the cane lands.", "Don't wrap the grip or the tip. Slippery grip, slippery tip.", "Don't swap in a decorative staff for the real cane."],
  sources: [CANE, CANE2],
  m: HAL({ head: ["fine", "bored", "anxious"], kw: ["cane", "walking stick", "mobility aid", "staff", "disability costume", "wheelchair costume", "accessible costume", "walker"] })
},
{
  id: "halcool", grp: "hal", title: "Heat-Safe Costumes for MS", short: "Stay cool under all that costume", mins: 15, e: 1,
  voice: "Heat makes MS symptoms louder. The costume should work around that, not fight it.",
  callouts: ["Cooling vest 30 to 60 minutes before.", "Breathable layers, no sealed mask.", "Ice water every 20 minutes.", "Mask-off breaks somewhere cool."],
  steps: [
    "Plan for heat. A warm room, a crowd, and layers can make MS symptoms worse fast. It usually fades once you cool down, but plan so it doesn't start.",
    "Skip sealed full-head masks and rubber hoods. Use makeup, a hat, or a half mask you can push up.",
    "Use light, breathable layers: cotton or moisture-wicking base, costume pieces on top that come off easily.",
    "Pre-cool: wear a cooling vest for 30 to 60 minutes before you go. The effect can last a couple of hours.",
    "Hide cooling inside the costume: a gel or phase-change vest under a robe or coat, a wet cooling towel around the neck under a collar.",
    "Carry ice water and sip every 20 minutes or so. A small spray bottle for your face and wrists helps too.",
    "Schedule cool-down breaks: step outside, find a fan or AC, take the hat off for 10 minutes.",
    "Know your early warning signs: blurry vision, weakness, heavier legs, more fatigue. That's your signal to cool down now, not later.",
    "Do a 30-minute dress rehearsal at home to see how hot it actually runs."
  ],
  shortcut: "Any costume with a coat, cape, or robe can hide a cooling vest. Choose those and the problem mostly solves itself.",
  avoid: ["Don't push through. Heat symptoms are a sign to cool off.", "Don't wear thick foam armor directly on your torso all night."],
  sources: [NMSS, VAC, VAB, FDA],
  m: HAL({ head: ["fine", "anxious", "pain"], kw: ["ms", "multiple sclerosis", "heat", "hot", "overheat", "cooling vest", "cool", "uhthoff", "heat sensitive", "costume heat"] })
},
{
  id: "halfx", grp: "hal", title: "SFX Makeup: Wounds, Bruises, Aging", short: "Practical effects for skin", mins: 45, e: 2,
  voice: "Movie wounds are just wax, color, and confidence.",
  callouts: ["Patch test first.", "Wax wound, edges blended.", "Bruise colors in layers.", "Remove gently with the right remover."],
  steps: [
    "Patch test everything 24 to 48 hours ahead: makeup, wax, glue, blood. Put a dab inside your arm. If you have sensitive skin, give it longer. Any itching, redness, or bumps means don't use it.",
    "Latex allergy? Skip liquid latex completely. Use scar wax or silicone-free products.",
    "Start on clean skin with a thin barrier layer (a skin-safe primer or a light moisturizer).",
    "Scar wax wound: warm a bit of wax in your fingers, press it on, blend the edges flat into the skin. Cut a groove with a spoon handle, add dark red in the groove, then fake blood.",
    "Bruise: dab colors with a sponge in layers. Fresh bruise is red and purple. Older bruise adds blue, then yellow-green at the edges. Keep it blotchy, not a circle.",
    "Aging: frown, squint, and smile, then shade the creases with brown-gray and highlight just beside them. Gray the brows and temples with a little cream or powder.",
    "Spirit gum holds things to skin. Use its matching remover. Never just pull a piece off.",
    "Takeoff: oil-based cleanser or the product's remover, warm water, and patience. Moisturize after.",
    "Near the eyes, use only products made for eyes. Skip colored contacts unless an eye doctor fitted them."
  ],
  shortcut: "Bruise colors on a cheekbone and dark circles under the eyes. Five minutes, no special products, and it reads as \"rough night\" from across a room.",
  avoid: ["Don't skip the patch test, especially with sensitive skin.", "Don't buy non-prescription colored contacts. They can seriously damage your eyes.", "Don't sleep in makeup or glue."],
  sources: [FDA, FDAM, FDAC, SKIN, SKIN2],
  m: HAL({ kw: ["makeup", "sfx", "special effects", "fx makeup", "wound", "scar", "bruise", "aging", "old age makeup", "zombie", "scar wax", "spirit gum", "liquid latex", "face paint", "contacts"] })
},
{
  id: "halblood", grp: "hal", title: "Fake Blood & Gore", short: "Kitchen recipe, three kinds", mins: 20, e: 1,
  voice: "Good fake blood is a little darker and a little thicker than you'd guess.",
  callouts: ["Corn syrup base.", "Red plus a drop of blue or green.", "Cocoa for thickness.", "Stain test before you wear it."],
  steps: [
    "Basic recipe: 1 cup corn syrup, 1 tablespoon red food coloring, and a tiny drop of blue or green to darken it. Real blood isn't bright red.",
    "Thicker, more opaque: stir in a spoon of cocoa powder or cornstarch. Thin it with water for drips.",
    "Mouth-safe: this kitchen recipe is the only kind for in the mouth. Don't put store blood in your mouth unless the label says it's mouth-safe.",
    "Scab or dried blood: mix a little coffee grounds and cocoa into a dab of the thick version.",
    "Patch test on your arm first. Food coloring can stain skin for a day.",
    "Stains: corn syrup blood stains fabric, grout, and carpet. Test on a hidden spot of the costume. Lay old towels in the car and on chairs.",
    "Wash it off with warm soapy water. Pre-treat clothes with dish soap and wash in cold."
  ],
  shortcut: "Drip a few drops from a spoon held high. Splatter looks more real than a wide smear.",
  avoid: ["Don't wear it to a friend's house with light carpet or a white couch.", "Don't use it near the eyes."],
  sources: [FDAM, SKIN2],
  m: HAL({ kw: ["fake blood", "blood", "gore", "zombie", "recipe", "corn syrup", "horror makeup", "splatter"] })
},
{
  id: "hallight", grp: "hal", title: "Practical Effects: Fog, Light, Sound", short: "Low fog, flicker, glow, and creaks", mins: 30, e: 2,
  voice: "Fog and a flickering light do more than a $200 animatronic.",
  callouts: ["Dry ice: gloves, tongs, warm water.", "Flicker bulb, not flames.", "UV light makes paint glow.", "Hidden speaker, low creak."],
  steps: [
    "Dry ice fog: put warm or hot water in a bucket or cauldron, then add dry ice with tongs or thick gloves. Never touch it bare-handed. Roughly a pound gives a few minutes of fog, so add chunks as you go.",
    "Dry ice rules: use it in ventilated space, never seal it in a closed container, keep it out of drinks, and keep kids and pets away. The fog sinks, so don't let little ones lie in it.",
    "Fog machine: use a fog chiller (a cooler box of ice the fog passes through) to keep it low to the ground.",
    "Lighting: cheap flicker LED bulbs in a porch light, orange and purple floodlights from below, and one green spotlight for anything creepy.",
    "Glowing eyes in a bush: two small LED tea lights behind cardboard with two eye holes. Spooky with no electricity bill.",
    "UV (black light): highlighter-yellow paint, white fabric, and fluorescent tape glow. A UV flashlight is cheap.",
    "Sound: a Bluetooth speaker hidden in a bush with a creaking-door or low drone track on loop, at low volume. A creak surprises more than a scream.",
    "Strobes: keep any flashing slow, under about 2 to 3 flashes per second, or skip them. Fast flashing can trigger seizures in photosensitive people. Put a sign up if you use any."
  ],
  shortcut: "One fog machine, one green floodlight, one creak on loop. That's a haunted porch.",
  avoid: ["Don't put dry ice in drinks or sealed bottles. It can burn and it can explode.", "Don't use candles in decorations. LED only.", "Don't use fast strobes."],
  sources: [IPC, ICE, EPI, EPIH, NFPA],
  m: HAL({ kw: ["fog", "dry ice", "fog machine", "lights", "lighting", "strobe", "black light", "uv", "glow", "sound effects", "special effects", "practical effects", "spooky sound"] })
},
{
  id: "halhaunt", grp: "hal", title: "Build a Yard Haunt", short: "Scares without the trips", mins: 45, e: 3,
  voice: "Plan the walk path first. The scares come second.",
  callouts: ["Clear path, battery-lit.", "Cords taped flat or rerouted.", "Scares beside the path, not on it.", "Ghost up high, out of the way."],
  steps: [
    "Walk the path first, at night, with the cane. That's the route guests and kids will take. It must be clear, flat, and lit.",
    "Falls are one of the biggest Halloween injuries. Light the steps and the walkway, and move hoses, pots, and toys out of the way.",
    "Plan zones: a graveyard on the lawn, something hanging in the tree, a creature by the door. Put the scares to the side, never in the path.",
    "Use outdoor-rated lights and cords only. Check for frayed wires. Don't overload extension cords. Tape cords flat or run them where nobody walks.",
    "Stake everything. Wind knocks over tombstones and ghosts.",
    "Cheap tombstones: foam insulation board or cardboard, a dark gray paint, a lighter dry-brush. Prop with garden stakes.",
    "Ghosts: cheesecloth draped over a balloon or ball on a stick, hung from a branch. They move in the breeze.",
    "Keep hay bales, cornstalks, and crepe paper away from heat sources and lights. They burn fast.",
    "Low energy: one zone per day, sitting down to assemble. Get help with ladders. Don't do ladders alone."
  ],
  shortcut: "Three spots of light (floodlight on the tree, flicker bulb on the porch, glow eyes in a bush) and one ghost. The dark does the rest.",
  avoid: ["Don't use open flames or candles anywhere guests walk.", "Don't block exits or the walkway with decorations.", "Don't climb a ladder alone with MS. Wait for help."],
  sources: [CPSC, NFPA],
  m: HAL({ head: ["bored", "fine"], kw: ["haunt", "yard haunt", "haunted house", "yard", "outdoor decorations", "graveyard", "tombstone", "ghost", "lawn", "porch decor"] })
},
{
  id: "haldecor", grp: "hal", title: "Decorate on a Budget", short: "Thrift, paint, and dollar store", mins: 30, e: 1,
  voice: "Most great decor is spray paint and something you were going to throw away.",
  callouts: ["Thrift finds, painted black.", "Potion bottles from old jars.", "Torn cheesecloth.", "Light does the heavy lifting."],
  steps: [
    "Pick a color story: black and orange, black and purple, or all white-and-gray creepy. It ties random stuff together.",
    "Thrift store: old frames, candlesticks, bottles, books, lace. Paint them flat black or gray.",
    "Dollar store: plastic spiders, skulls, gauze, battery tea lights. Group them in odd numbers.",
    "Potion bottles: old jars, colored water, a printed label, a drip of hot glue for wax.",
    "Creepy cloth: cheesecloth over furniture, torn and pulled apart. Lightly spray with tea for an aged look.",
    "Light it: swap one lamp for an orange or purple bulb and add battery tea lights. That's 80% of the mood.",
    "Store it: one labeled bin per zone so next year's setup is open-and-place."
  ],
  shortcut: "Swap every lamp bulb in one room for orange or purple and add six tea lights. Instant set.",
  avoid: ["Don't drape cloth over lamps or heaters.", "Don't put fake cobwebs where they can reach candles or bulbs."],
  sources: [NFPA],
  m: HAL({ kw: ["decorate", "decorations", "decor", "budget", "cheap", "dollar store", "thrift", "indoor decor", "spooky decor"] })
},
{
  id: "haltot", grp: "hal", title: "Trick-or-Treat Porch Setup", short: "Hand out candy from a chair", mins: 20, e: 1,
  voice: "You get to sit, they come to you, and everyone's in a good mood. Best job on Halloween.",
  callouts: ["Chair and a side table.", "Two bowls: candy and non-food.", "Clear, lit steps.", "LED pumpkins."],
  steps: [
    "Sit. Put a comfy chair and a small table by the door or at the end of the walk. You don't have to get up 80 times.",
    "Two bowls: one for candy, one for non-food treats (stickers, glow bracelets, bubbles, pencils). Kids with food allergies and diabetes get something too. A small sign by that bowl helps.",
    "Pick latex-free non-food treats, since latex is a common allergy.",
    "Clear and light the path. Move the hose, the welcome mat that slides, and anything kids could trip on. They run.",
    "LED or battery lights in pumpkins, never candles. Costumes brush right past them.",
    "Pets inside, in a quiet room. Doorbells and screaming kids stress them out.",
    "Have a closing sign ready: \"Out of candy, happy Halloween!\" Lights off when you're done.",
    "Bring water, a blanket or fan, and your phone. The night can run longer than planned."
  ],
  shortcut: "Set up in the driveway instead of the door. No doorbell, no stairs, and you see them coming.",
  avoid: ["Don't hand out homemade treats to strangers' kids. Parents usually toss them.", "Don't use candles in jack-o'-lanterns on a busy porch."],
  sources: [FARE, CPSC, NFPA, FDAF],
  m: HAL({ head: ["fine", "bored", "lonely"], kw: ["trick or treat", "trick-or-treat", "candy", "porch", "treats", "trick or treaters", "doorbell", "allergy", "non-food treats", "hand out candy"] })
},
{
  id: "halparty", grp: "hal", title: "Host a Halloween Party", short: "Low-energy host, big-fun party", mins: 30, e: 2,
  voice: "Host the party you'd want to go to, then let the guests do the work.",
  callouts: ["Potluck table.", "One activity, not a schedule.", "Quiet room set up.", "Exits clear."],
  steps: [
    "Pick a size you can handle. 8 to 12 people is a party. 40 is an event.",
    "Put a start AND end time on the invite. It's normal, and it saves you at 11 p.m.",
    "Make it potluck: you do the main dish and drinks, guests bring sides and desserts. Ask about allergies on the invite.",
    "One activity is enough: a costume contest, a pumpkin-carving table, a horror movie, or a spooky board game. Not a schedule.",
    "Set up a quiet room: dim, cool, a chair, no music. For you and anyone else who needs it.",
    "Keep exits clear. No decorations blocking doors, no cords across walkways.",
    "Battery candles and LED lights only. Costumes have capes and sleeves.",
    "Put a cooler or ice tub out for drinks so you're not running to the fridge.",
    "Assign a helper or two: someone for the door, someone to start the cleanup.",
    "Start cleanup at the end time by turning the music down and the lights up. People get the hint."
  ],
  shortcut: "Pizza, a horror movie marathon, and \"wear a costume or else.\" You order, they come, you watch.",
  avoid: ["Don't plan every minute.", "Don't overdo the fog or strobes inside. Smoke alarms and guests both object."],
  sources: [NFPA, FDAB, USDA, EPIH],
  m: HAL({ head: ["fine", "lonely", "bored", "anxious"], who: ["alone", "family"], kw: ["party", "host", "hosting", "halloween party", "costume party", "guests", "invite", "potluck"] })
},
{
  id: "halfood", grp: "hal", title: "Spooky Food That's Easy", short: "Fun party food that won't make anyone sick", mins: 30, e: 2,
  voice: "Spooky food is regular food with eyes on it.",
  callouts: ["Two hours out, then fridge.", "Ice under cold dishes.", "Pasteurized cider only.", "One safe dish for you."],
  steps: [
    "Rule of thumb: perishable food goes back in the fridge after 2 hours out. If it's above 90°F (hot outdoor party), make it 1 hour.",
    "Keep cold dishes cold by nesting them in a bowl of ice. Keep hot dishes in a slow cooker on warm.",
    "Put out small platters and refill them, instead of one huge one sitting for hours.",
    "Serve pasteurized cider and juice. Unpasteurized can carry bacteria.",
    "Easy spooky ideas: deviled-egg eyeballs (olive slice pupil), mummy hot dogs in crescent dough, cheese-stick witch brooms, clementines with a celery stem as pumpkins, a dip with a plastic spider on it.",
    "Make one dish safe for you. If you're low-FODMAP, a plate of rice crackers, cheddar, grapes, and carrots with a plain dip works. Then you're not hungry at your own party.",
    "Label anything with nuts, gluten, or dairy. A folded index card is enough."
  ],
  shortcut: "Order the main dish, decorate store-bought sides with candy eyes. Nobody's checking.",
  avoid: ["Don't leave the dip out all night.", "Don't put dry ice directly in punch you'll drink. Put it in an outer bowl under the punch bowl, if at all."],
  sources: [FDAF, FDAB, USDA, IPC],
  m: HAL({ head: ["hungry", "fine", "bored"], kw: ["food", "party food", "snacks", "recipes", "spooky food", "treats", "drinks", "punch", "cider", "low fodmap", "food safety"] })
},
{
  id: "halpump", grp: "hal", title: "Pumpkins: Carve, Paint, or Fake", short: "Jack-o'-lanterns without the ER trip", mins: 40, e: 2,
  voice: "The best jack-o'-lantern is the one where you still have all your fingers.",
  callouts: ["Cut the lid from the back.", "Scoop thin on the face side.", "Saw, don't stab.", "LED inside."],
  steps: [
    "Choose your effort: carve (most work), paint (sit and paint, no knives), or a craft-store foam pumpkin (carve once, keep for years).",
    "Carving: sit at a table. Put down newspaper. Use a pumpkin carving kit saw, not a kitchen knife. Saws wobble less.",
    "Cut the lid from the back at an angle, so it doesn't fall in. Or cut the hole in the bottom and set it over the light.",
    "Scoop out seeds and thin the face wall to about an inch. Thinner walls carve easier and glow more.",
    "Tape a printed pattern on, poke along the lines with a pin, then saw from dot to dot.",
    "Saw in short up-and-down strokes. Keep your other hand behind the blade, not in front.",
    "Light it with an LED or battery light. Never candles on a porch with costumes walking by.",
    "Painting: acrylic paint, a sealant spray, and a fat brush. Kids can do it without a blade.",
    "Rub petroleum jelly on cut edges to slow drying. A carved pumpkin lasts 3 to 5 days in the heat."
  ],
  shortcut: "Paint two eyes and a mouth with black acrylic. 10 minutes, no knives, lasts weeks.",
  avoid: ["Don't carve if your hands are shaky or tired that day. Paint instead.", "Don't carve too early. Carved pumpkins rot fast in warm weather."],
  sources: [NFPA, CPSC],
  m: HAL({ kw: ["pumpkin", "carve", "carving", "jack o lantern", "jack-o-lantern", "paint pumpkin", "gourd"] })
},
{
  id: "halgo", grp: "hal", title: "Going to a Halloween Party", short: "Show up, have fun, leave on your terms", mins: 15, e: 1,
  voice: "Wear the costume, enjoy the costumes, and know where the door is.",
  callouts: ["Costume you tested at home.", "Pocket kit packed.", "Quiet spot found early.", "Ride home ready."],
  steps: [
    "Wear the costume at home for 30 minutes first. Fix anything that pinches, itches, or overheats.",
    "Pack a pocket kit: meds, water, a snack you can eat, earplugs, makeup wipes, a safety pin, a phone charger.",
    "Ask the host ahead if there'll be strobes, fog, or loud music. Bring earplugs or sunglasses if there will be.",
    "Costume talk is easy small talk: \"What are you?\" \"How'd you make that?\" Everyone wants to be asked.",
    "Know your exit: how you're getting home, about what time, and your one-line goodbye. See the Leave a Conversation guide.",
    "Find the quiet spot early: the porch, the kitchen, the backyard. That's your reset spot.",
    "Drive or ride with someone, and go home when you're ready. Leaving early at a costume party is completely normal.",
    "Plan tomorrow as a rest day."
  ],
  shortcut: "Go early when it's still quiet, leave when it gets loud. You get the best part of the party.",
  avoid: ["Don't wear a mask that blocks your view while driving or walking in the dark.", "Don't stay in heat or flashing lights to be polite."],
  sources: [FDA, EPIH, NMSS],
  m: HAL({ head: ["anxious", "lonely", "fine", "bored"], loc: ["home", "out", "car"], who: ["alone", "family", "strangers"], kw: ["party", "go to a party", "costume party", "invited", "social", "halloween party", "attend"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
