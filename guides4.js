/* Next Move field guides, part 4: make & fix. grp: "make" */
(() => {
const GOLD = ["Golden: Color Mixing Guide", "https://goldenartistcolors.com/resources/color-mixing-guide"];
const GOLDC = ["Golden: Clean Color Mixing", "https://goldenartistcolors.com/resources/clean-color-mixing"];
const VAL = ["Fine Art Tutorials: Value in Art", "https://finearttutorials.com/guide/value-in-art/"];
const LOUVRE = ["Louvre: Portrait of Lisa Gherardini (Mona Lisa)", "https://collections.louvre.fr/en/ark:/53355/cl010062370"];
const OSHA = ["OSHA 3080: Hand and Power Tools", "https://www.osha.gov/sites/default/files/publications/OSHA3080.pdf"];
const P = { head: ["bored", "fine"], loc: ["home"] };
window.GUIDES.push(
{
  id: "paint1", grp: "make", title: "Painting 1: Color by Numbers", short: "Learn brush control first", mins: 30, e: 1,
  voice: "Level one. The thinking's done for you, so your hand can learn the job.",
  callouts: ["Kit panel: each shape has a number.", "Paint pot with the matching number.", "Small round brush. Tip only, light pressure.", "Water cup and paper towel. Rinse between colors."],
  steps: ["Work in good light. Prop the panel at a slight angle.", "Start with the darkest or largest number.", "Load the tip only. Paint the edges of a shape first, then fill the middle.", "Thin coat. If the number shows through, do a second coat after it dries.", "Rinse and blot the brush before switching colors.", "Close each pot as you finish. They dry out fast.", "Stop while it's still fun. Finish one area per session."],
  shortcut: "Squint at the finished panel. That blurry version is what real painters look for, and you just practiced it.",
  avoid: ["Don't soak the brush up to the metal. Paint dries in there and ruins it.", "Don't fix wet mistakes. Let it dry, then paint over."],
  sources: [["Smithsonian: Paint by Number exhibition", "https://www.si.edu/exhibitions/paint-number-accounting-taste-1950s:event-exhib-2662"], GOLDC],
  m: { ...P, kw: ["paint", "painting", "color by numbers", "paint by number", "art", "hobby"] }
},
{
  id: "paint2", grp: "make", title: "Painting 2: Draw What You See", short: "Shapes, lines, and darks", mins: 30, e: 1,
  voice: "You don't draw a cup. You draw the shapes a cup makes. Different thing.",
  callouts: ["Simple object: a mug or an apple, one light from the side.", "Pencil and cheap paper.", "Light lines first: big shapes only.", "Shade three values: light, middle, dark."],
  steps: ["Set one object on a table with one lamp from the side.", "Look for big shapes: circle, box, cylinder. Sketch them lightly.", "Measure: hold your pencil at arm's length to compare height and width.", "Fix the outline. Erase the guide lines you don't need.", "Squint. Find the darkest dark and the lightest light.", "Shade three values only: light, middle, dark.", "Do one 10-minute drawing a day for a week. Keep them all."],
  shortcut: "Grid method: draw a grid over a photo and a matching grid on paper. Copy one square at a time. Painters have used it for centuries.",
  avoid: ["Don't draw what you think it looks like. Look up more than down.", "Don't press hard early. Light lines are easy to fix."],
  sources: [VAL, GOLD],
  m: { ...P, kw: ["drawing", "draw", "sketch", "paint", "painting", "art"] }
},
{
  id: "paint3", grp: "make", title: "Painting 3: Mixing Color", short: "Three tubes and white", mins: 45, e: 2,
  voice: "Three colors and white make nearly everything. The rest is practice.",
  callouts: ["Primaries: a warm red, a yellow, a blue, plus white.", "Palette knife for clean mixes.", "Value strip: white to dark in steps.", "Swatch chart: label every mix."],
  steps: ["Use acrylic: water cleanup, dries fast, cheap.", "Mix with a knife, not a brush. Cleaner color, less waste.", "Make a value strip: one color plus white, from light to dark in 5 to 9 steps.", "Mix secondaries: red+yellow, yellow+blue, blue+red. Note the amounts.", "Dull a color by adding a bit of its opposite (red with green, blue with orange).", "Paint each mix as a swatch on card and write the recipe under it.", "Let swatches dry before judging. Acrylic dries a bit darker."],
  shortcut: "Add dark to light in tiny amounts, never light to dark. A speck of blue changes white; a lot of white barely changes blue.",
  avoid: ["Don't add black to darken everything. It turns colors muddy. Use the opposite color or a dark blue.", "Don't over-stir. Fewer strokes, cleaner color."],
  sources: [GOLD, GOLDC, ["Atelier School of Art: Color Mixing Guide", "https://atelierschoolofart.com/color-mixing-guide/"]],
  m: { ...P, kw: ["color mixing", "mix colors", "paint", "painting", "acrylic"] }
},
{
  id: "paint4", grp: "make", title: "Painting 4: Your First Real Painting", short: "Simple still life", mins: 60, e: 2,
  voice: "No numbers this time. Big brush, big shapes, small details last.",
  callouts: ["Setup: two or three simple objects, one light.", "Thin sketch in a single color.", "Block in big shapes, darks first.", "Small brush only at the end for highlights."],
  steps: ["Pick two or three simple objects: fruit, a mug, a cloth.", "Sketch the shapes with thin paint, one color.", "Block in the darks and shadows with a big brush.", "Add middle values, then the lights.", "Keep edges soft where shapes turn away from the light.", "Last 10 minutes: small brush, brightest highlights only.", "Step back across the room. Fix the one thing that looks most wrong. Stop."],
  shortcut: "Paint on a small canvas board, about 8x10. Small means finished, and finished teaches more than perfect.",
  avoid: ["Don't start with details. Eyes on the big shapes.", "Don't keep fiddling. Overworked paint looks worse."],
  sources: [GOLDC, VAL],
  m: { ...P, kw: ["still life", "first painting", "paint", "painting", "canvas"] }
},
{
  id: "paint5", grp: "make", title: "Painting 5: Light, Edges, and Landscapes", short: "Depth and atmosphere", mins: 60, e: 2,
  voice: "Far things are lighter, bluer, and softer. Learn that and you can paint distance.",
  callouts: ["Distant hills: lighter, bluer, softer.", "Middle ground: medium value and detail.", "Foreground: darkest darks, sharpest edges.", "Sky first, then work forward."],
  steps: ["Use a photo or a window view. Simplify it to 3 or 4 zones.", "Paint the sky first, lighter near the horizon.", "Distant shapes: mix in white and a bit of blue. Soft edges.", "Middle ground: more color, a little more detail.", "Foreground: strongest darks and sharpest edges.", "Blend some edges, leave others sharp. That contrast is what draws the eye.", "Do small studies, 20 minutes each. Ten small beats one big."],
  shortcut: "Leonardo painted this effect behind the Mona Lisa: the far landscape fades into blue haze. Practicing it here sets up level 7.",
  avoid: ["Don't paint every leaf. Suggest them with shapes.", "Don't make the sky one flat color."],
  sources: [LOUVRE, VAL],
  m: { ...P, kw: ["landscape", "paint", "painting", "sky", "trees"] }
},
{
  id: "paint6", grp: "make", title: "Painting 6: Faces and Portraits", short: "Proportions and skin", mins: 60, e: 3,
  voice: "Faces are just shapes with opinions. Measure, then trust the measuring.",
  callouts: ["Egg shape for the head.", "Eyes sit about halfway down.", "Nose about halfway from eyes to chin; mouth a third from nose to chin.", "Skin mix: red, yellow, white, a touch of blue to cool."],
  steps: ["Start from a clear photo with one light source.", "Draw an egg shape. Mark a line halfway down: that's the eye line.", "Head is about five eyes wide. Place the eyes on the line.", "Place the nose and mouth with the proportions on the plate. Check against the photo.", "Mix a base skin color: red, yellow, white. Cool shadows with a touch of blue or green.", "Paint big light and shadow shapes first. Features last.", "Compare to the photo upside down. Errors jump out."],
  shortcut: "Paint a few public-domain master portraits from museum websites. Copying is how painters have trained for centuries.",
  avoid: ["Don't outline features with dark lines. Faces have edges, not outlines.", "Don't make skin pink-plus-white. It goes doll-like."],
  sources: [VAL, GOLD],
  m: { ...P, kw: ["portrait", "face", "faces", "paint", "painting"] }
},
{
  id: "paint7", grp: "make", title: "Painting 7: Copy the Mona Lisa", short: "A master copy, layer by layer", mins: 120, e: 3,
  voice: "Final level. Leonardo took years. You get to take months, and nobody's grading.",
  callouts: ["Panel with smooth white ground (gesso).", "Transfer the drawing with a grid or tracing.", "Monochrome underpainting: all the values in one brown.", "Thin transparent glazes, each left to dry, for soft sfumato."],
  steps: ["Get a high-resolution image from the Louvre's collection site. The painting is public domain.", "Prepare a rigid panel with several thin coats of gesso. Sand smooth.", "Grid and transfer the drawing. Check the face proportions twice.", "Underpaint in one warm brown: the whole picture in values only.", "Switch to oil for the color layers. Thin glazes: color plus medium, very transparent.", "Let each layer dry before the next. Days, sometimes a week.", "Build the soft smoky edges (sfumato) slowly, layer on layer. No hard lines on the face.", "Landscape last: blue haze in the distance, like level 5.", "Sign the back as a copy, with the date. Museum copyist programs often require copies to be a different size and clearly marked."],
  shortcut: "Want to copy in a real museum? Big museums run copyist programs. Search your nearest major museum's copyist rules.",
  avoid: ["Don't rush drying. Thick, fast layers crack.", "Don't sell it as the original. Obviously. But label it."],
  sources: [LOUVRE, ["Britannica: Mona Lisa", "https://www.britannica.com/topic/Mona-Lisa-painting"], ["The Met: Copyist Program", "https://www.metmuseum.org/hubs/copyist-program"]],
  m: { ...P, kw: ["mona lisa", "master copy", "oil painting", "glazing", "paint", "painting"] }
},
{
  id: "tools", grp: "fix", title: "Basic Tool Use", short: "Drill, hammer, saw, safely", mins: 20, e: 2,
  voice: "Right tool, good condition, used the way it was made. That's most of tool safety.",
  callouts: ["Safety glasses. Every time.", "Clamp the work. Not your hand.", "Unplug or pull the battery before changing bits or blades.", "Cut and drill away from your body."],
  steps: ["Inspect first: cracked handle, frayed cord, dull blade? Don't use it.", "Put on safety glasses. Ear protection for loud tools.", "Clamp small pieces. Never hold them while drilling or cutting.", "Drill: pick the bit, tighten the chuck, start slow, keep it straight.", "Hammer: hold near the end of the handle, tap to start, then full swings.", "Saw: let the saw do the work. Long smooth strokes.", "Unplug before changing bits or blades. Put tools away clean."],
  shortcut: "Mark the spot with a pencil and make a small dent with a nail first. Drill bits won't wander.",
  avoid: ["Don't carry a power tool by its cord.", "Don't wear loose sleeves or dangling jewelry around spinning tools."],
  sources: [OSHA, ["OSHA: Hand and Power Tools", "https://www.osha.gov/hand-power-tools"]],
  m: { loc: ["home"], kw: ["tools", "drill", "hammer", "saw", "tool", "workshop"] }
},
{
  id: "homecare", grp: "fix", title: "Basic Home Maintenance", short: "A monthly and yearly checklist", mins: 30, e: 2,
  voice: "Fifteen minutes a month beats a weekend of disaster.",
  callouts: ["Smoke alarm: press test monthly.", "HVAC filter: check monthly, change at least every 3 months.", "GFCI outlet: press Test, then Reset, monthly.", "Dryer: clean the lint screen every load; check the outside vent flap."],
  steps: ["Monthly: test every smoke alarm.", "Monthly: check the HVAC filter. Dirty? Swap it. At least every 3 months.", "Monthly: press Test then Reset on each GFCI outlet (kitchen, bath, outside).", "Every load: clean the dryer lint screen.", "Every few months: run the dryer and check the outside flap opens and air blows out.", "Yearly: have the furnace or heat pump serviced.", "Yearly: clean the dryer vent duct, sooner if loads take longer to dry.", "Every 10 years: replace smoke alarms."],
  shortcut: "Add \"Monthly home check\" to your list as a repeating task. Set the time of day you actually have energy.",
  avoid: ["Don't ignore a GFCI that won't reset. Call an electrician.", "Don't use plastic or foil accordion dryer duct. Metal duct is safer."],
  sources: [["USFA: Smoke Alarms", "https://www.usfa.fema.gov/prevention/home-fires/prepare-for-fire/smoke-alarms/"], ["ENERGY STAR: Heat & Cool Efficiently", "https://www.energystar.gov/saveathome/heating-cooling"], ["CPSC: GFCI Fact Sheet", "https://www.cpsc.gov/s3fs-public/099_0.pdf"], ["CPSC: Overheated Clothes Dryers", "https://www.cpsc.gov/s3fs-public/5022.pdf"]],
  m: { loc: ["home"], kw: ["maintenance", "filter", "smoke alarm", "gfci", "dryer vent", "house"] }
},
{
  id: "diy", grp: "fix", title: "DIY Reference", short: "Studs, anchors, screws, sizes", mins: 10, e: 1,
  voice: "Cheat sheet. Look it up, do the job, put the tape measure back where you found it.",
  callouts: ["Studs: usually 16 inches apart, center to center (sometimes 24).", "Stud finder, or knock: solid sound means stud.", "Wall anchors, light to heavy: plastic, self-drilling, toggle.", "Screw into a stud whenever you can."],
  steps: ["Heavy thing? Find a stud first. A screw into wood beats any anchor.", "Under about 10 lbs between studs: plastic or self-drilling anchor.", "Mirrors, shelves, towel bars: metal self-drilling anchor or toggle bolt.", "TV mounts and heavy cabinets: into studs only.", "Always check the weight rating on the anchor package. Pick one rated well above your item.", "Pilot hole: slightly smaller than the screw's threads. Prevents wood from splitting.", "Measure twice, cut once. Pencil marks beat memory."],
  shortcut: "Find one stud, then measure 16 inches over to find the next. Confirm with a small nail where the hole will be hidden.",
  avoid: ["Don't drill near outlets or switches, or straight up from them. Wires run there.", "Don't trust a mystery anchor from a mixed bag for anything over a picture frame."],
  sources: [["This Old House: Choose the Right Hanging Hardware", "https://www.thisoldhouse.com/walls/how-to-choose-the-right-hanging-hardware"], OSHA],
  m: { loc: ["home"], kw: ["diy", "stud", "anchor", "drywall", "screw", "hang", "shelf", "tv mount"] }
}
);

const FS4 = ["FoodSafety.gov: 4 Steps to Food Safety", "https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety"];
const FST = ["FoodSafety.gov: Safe Minimum Internal Temperatures", "https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures"];
const CK = { head: ["fine", "bored"], loc: ["home"] };
window.GUIDES.push(
{
  id: "cook1", grp: "make", title: "Cooking 1: Kitchen Safety and Knife Basics", short: "Clean, separate, cut safely", mins: 20, e: 1,
  voice: "Level one. Keep your fingers and keep your lunch down. Everything else is seasoning.",
  callouts: ["Wash hands 20 seconds, before and after raw meat.", "Two boards: one for produce, one for raw meat.", "Sharp knife, firm grip. Other hand in a claw: fingertips tucked.", "Food thermometer: the only real way to know it's done."],
  steps: ["Wash hands with soap for 20 seconds.", "Put a damp paper towel under the cutting board so it can't slide.", "Cut a flat side on round foods so they don't roll.", "Claw grip: curl your fingertips under, knuckles toward the blade.", "Keep raw meat on its own board and plate. Wash them in hot soapy water after.", "Use a sharp knife. Dull knives slip.", "Clean as you go. Scraps in a bowl, not a pile."],
  shortcut: "Buy pre-cut vegetables on low-energy weeks. Cooking counts even if a store did the chopping.",
  avoid: ["Don't try to catch a falling knife. Step back.", "Don't put cooked food back on the plate that held it raw."],
  sources: [FS4, ["Utah State Extension: Vegetable Cutting Knife Safety", "https://extension.usu.edu/createbetterhealth/blog/vegetablecuttingknifesafety.php"]],
  m: { ...CK, kw: ["cooking", "cook", "knife", "kitchen", "food safety", "chop"] }
},
{
  id: "cook2", grp: "make", title: "Cooking 2: Eggs and Heat Control", short: "Learn your stove on cheap food", mins: 15, e: 1,
  voice: "Eggs are cheap and they tell on you instantly. Perfect teacher.",
  callouts: ["Nonstick pan on medium-low.", "A little butter or oil. It shimmers when hot.", "Spatula: push slowly for soft scrambled eggs.", "Done: whites and yolks firm, no liquid egg left. Safest."],
  steps: ["Crack eggs into a bowl first, not the pan. Fish out shell.", "Add a pinch of salt and whisk with a fork.", "Pan on medium-low. Add a little butter or oil.", "Pour in eggs. Wait 10 seconds.", "Push slowly from the edges to the middle with a spatula.", "Pull the pan off the heat as soon as no liquid egg is left. Overcooked eggs go rubbery.", "Next time try fried: same heat, lid on for a minute to set the top."],
  shortcut: "Heat control is the whole skill. Too fast and things burn outside, raw inside. When in doubt, turn it down.",
  avoid: ["Don't crank the heat to save time.", "Don't use metal tools on a nonstick pan."],
  sources: [FST, FS4],
  m: { ...CK, kw: ["eggs", "breakfast", "cooking", "cook", "scrambled"] }
},
{
  id: "cook3", grp: "make", title: "Cooking 3: One-Pan Dinner", short: "Protein, vegetables, one sheet pan", mins: 40, e: 2,
  voice: "One pan, one oven, one thing to wash. Dinner for people with things to do.",
  callouts: ["Sheet pan lined with foil or parchment.", "Protein: chicken pieces, sausage, tofu, or fish.", "Vegetables cut the same size, spread out.", "Thermometer in the thickest piece."],
  steps: ["Heat the oven to about 425°F (220°C).", "Line a sheet pan with foil or parchment.", "Cut vegetables into similar-size pieces. Toss with oil and salt.", "Add the protein. Leave space between pieces so they roast instead of steam.", "Roast about 20 to 30 minutes. Flip halfway.", "Check temperature: poultry 165°F, ground meat 160°F, fish 145°F.", "Refrigerate leftovers within 2 hours."],
  shortcut: "Hard vegetables (potatoes, carrots) go in 10 minutes early. Soft ones (zucchini, peppers) join with the protein.",
  avoid: ["Don't crowd the pan. Crowded food goes soggy.", "Don't guess on chicken. Use the thermometer."],
  sources: [FST, FS4],
  m: { ...CK, kw: ["dinner", "sheet pan", "cooking", "cook", "chicken", "meal"] }
},
{
  id: "cook4", grp: "make", title: "Cooking 4: Batch Cook and Leftovers", short: "Cook once, eat three times", mins: 60, e: 2,
  voice: "Good-energy day you feeds bad-energy day you. That's the deal.",
  callouts: ["Pot of rice or pasta.", "Big batch of one protein.", "Shallow containers so food cools fast.", "Label with the date. Eat within 3 to 4 days."],
  steps: ["Pick a good-energy day.", "Cook a big pot of rice or pasta.", "Cook one protein in bulk: a sheet pan of chicken, a pot of beans, or ground meat.", "Roast or steam one big batch of vegetables.", "Split into shallow containers. Fridge within 2 hours.", "Label with the date. Eat within 3 to 4 days, or freeze.", "Reheat leftovers until steaming hot (165°F)."],
  shortcut: "Mix and match the same three parts all week: rice bowl, wrap, soup. Same food, different meal.",
  avoid: ["Don't leave food out to cool all evening. Fridge it warm; that's fine.", "Don't keep fridge leftovers past 4 days."],
  sources: [FS4, FST, ["ACL: Food Safety in Older Adults", "https://acl.gov/sites/default/files/nutrition/Food%20Safety%20in%20Older%20Adults%20Final_508.pdf"]],
  m: { ...CK, kw: ["meal prep", "batch", "leftovers", "cooking", "cook", "rice"] }
}
);
})();

const TOH = (t, u) => ["This Old House: " + t, "https://www.thisoldhouse.com/" + u];
const H = { loc: ["home"] };
window.GUIDES.push(
{
  id: "runtoilet", grp: "fix", title: "Running Toilet", short: "Keeps filling, wastes water", mins: 30, e: 1,
  voice: "Most running toilets are a tired rubber flap. Cheap part, ten-minute fix.",
  callouts: ["Tank lid off: look inside.", "Flapper: the rubber seal at the bottom.", "Chain: a little slack, not tangled.", "Shutoff valve behind the toilet."],
  steps: ["Take the tank lid off. Set it somewhere it can't fall.", "Dye test: a few drops of food coloring in the tank. Wait 10 minutes without flushing.", "Color in the bowl? The flapper is leaking.", "Check the chain first: tangled or too tight keeps the flapper open. Leave a little slack.", "Still leaking: turn the shutoff behind the toilet clockwise, flush to empty the tank.", "Unhook the old flapper and take it to the store to match it.", "Clip the new one on, hook the chain, turn the water back on, and test again."],
  shortcut: "Flush after the dye test so the color doesn't stain. Then put \"Toilet dye test\" on your list once a year.",
  avoid: ["Don't force a stuck shutoff valve. If it won't turn, use the main shutoff.", "Don't put cleaning tablets in the tank. Some wear out the flapper faster."],
  sources: [["EPA WaterSense: Home Maintenance", "https://www.epa.gov/watersense/home-maintenance"], ["EPA WaterSense: Fix a Leak Week", "https://www.epa.gov/watersense/fix-leak-week"]],
  m: { ...H, kw: ["running toilet", "toilet running", "toilet", "flapper", "plumbing", "leak"] }
},
{
  id: "sinkclog", grp: "fix", title: "Clogged Sink Drain", short: "Slow or stopped sink", mins: 30, e: 2,
  voice: "Hair, soap, grease. The clog is usually closer than you think.",
  callouts: ["Pull the stopper and clean off the hair.", "Wet rag in the overflow hole.", "Cup plunger, a few inches of water.", "Bucket under the P-trap (the curved pipe)."],
  steps: ["Pull out the stopper. Clean off the hair and gunk. That fixes a lot of bathroom sinks.", "Still slow? Leave a few inches of water in the basin.", "Stuff a wet rag in the overflow hole.", "Cup plunger over the drain. Plunge hard for 20 to 30 seconds. Repeat a few times.", "Still stuck: bucket under the P-trap. Loosen both slip nuts by hand, pull it, and clean it out.", "Put it back hand-tight. Run water and check for drips.", "Still clogged past the trap? Time for a drain snake or a plumber."],
  shortcut: "Use a flat cup plunger for sinks. The toilet kind with the flap doesn't seal on a flat basin.",
  avoid: ["Don't mix drain chemicals, or plunge after using them. Splash burns.", "Don't overtighten plastic trap nuts. They crack."],
  sources: [TOH("How To Unclog a Bathroom Sink", "bathrooms/how-to-unclog-a-sink")],
  m: { ...H, kw: ["clogged sink", "sink", "drain", "slow drain", "plumbing", "clog"] }
},
{
  id: "faucet", grp: "fix", title: "Leaky Faucet and Shutoff Valves", short: "Drip, drip, drip", mins: 45, e: 2,
  voice: "First skill of plumbing: turning the water off. Everything else comes after.",
  callouts: ["Shutoff valves under the sink: hot and cold.", "Rag and towel to catch drips and small parts.", "Cartridge or stem: the part that wears out.", "Washers and screws laid out in order. Take the worn one to the store."],
  steps: ["Find the two shutoff valves under the sink. Turn both clockwise until they stop.", "Open the faucet to drain the pressure.", "Cover the drain with a rag or stopper.", "Pop the cap, remove the handle screw, lift off the handle.", "Pull the cartridge or stem. Lay the parts out in order on a towel.", "Take the worn part to a hardware store and get an exact match.", "Reassemble in reverse order. Turn water back on slowly and check for leaks."],
  shortcut: "Take a phone photo at every step of taking it apart. Reassembly becomes a slideshow in reverse.",
  avoid: ["Don't take apart anything that still has water pressure.", "Water coming from the wall, not the faucet? Call a plumber."],
  sources: [TOH("How to Fix a Leaky Shut-Off Valve", "plumbing/how-to-fix-a-leaky-shut-off-valve"), ["Tualatin Valley Water District: Fix a Leaky Faucet", "https://www.tvwd.org/DocumentCenter/View/614/Even-You-Can-Fix-a-Leaky-Faucet-Brochure"]],
  m: { ...H, kw: ["leaky faucet", "faucet", "drip", "shutoff", "plumbing", "valve"] }
},
{
  id: "breaker", grp: "fix", title: "Tripped Breaker or Dead Outlet", short: "Power out in one room", mins: 10, e: 1,
  voice: "Reset, don't repair. Anything past flipping a switch is an electrician's job.",
  callouts: ["Breaker panel: open the door, not the cover.", "Tripped breaker sits in the middle or off.", "Push fully off, then on.", "Check nearby GFCI outlets: press Reset."],
  steps: ["Unplug or turn off things in the dead room.", "Check GFCI outlets nearby (kitchen, bath, garage, outside). Press Reset.", "Open the breaker panel door. Look for a switch in the middle or off position.", "Push it fully off, then back on.", "Plug things back in one at a time.", "Trips again right away? Leave it off and call an electrician.", "Label the breakers while you're there. Future you will thank you."],
  shortcut: "Trips when the microwave and hair dryer run together? That's an overloaded circuit. Move one to another room.",
  avoid: ["Don't remove the panel cover. Ever.", "Burning smell, scorch marks, or a warm outlet: stop and call an electrician."],
  sources: [["ESFI: Home Electrical System Guide (via NJ DCA)", "https://www.nj.gov/dca/dhcr/offices/docs/wap/Electrical_Safety_Foundation_International_ESFi_Electrical_Safety_Workbook.pdf"], ["CPSC: GFCI Fact Sheet", "https://www.cpsc.gov/s3fs-public/099_0.pdf"]],
  m: { ...H, kw: ["breaker", "tripped", "outlet", "no power", "electrical", "power out room"] }
},
{
  id: "drywall", grp: "fix", title: "Patch a Hole in Drywall", short: "Nail holes to doorknob holes", mins: 30, e: 2,
  voice: "Thin coats, light sanding, patience. Walls forgive you if you let them dry.",
  callouts: ["Spackle and a putty knife for small holes.", "Mesh patch for holes up to a few inches.", "Feather the edges wide and thin.", "Sanding sponge, then paint."],
  steps: ["Small nail holes: press spackle in with a putty knife. Scrape flush.", "Bigger holes (up to a few inches): stick a self-adhesive mesh patch over it.", "Spread a thin coat of compound over the patch, wider than the hole.", "Let it dry completely. Check the label for time.", "Sand lightly. Add a second thin coat, wider still. Dry and sand again.", "Wipe the dust, prime, then paint.", "Big holes need a new piece of drywall screwed to wood backing. That's a level-two job."],
  shortcut: "Shine a flashlight sideways across the patch. Every bump shows. Sand those, and it'll vanish once painted.",
  avoid: ["Don't glob on one thick coat. It cracks and takes forever to dry.", "Don't skip primer. Patches show through paint without it."],
  sources: [TOH("How to Patch Holes in Drywall", "walls/how-to-patch-holes-in-drywall"), TOH("How To Fix a Hole in a Wall", "walls/how-to-fix-a-hole-in-the-wall")],
  m: { ...H, kw: ["drywall", "hole in wall", "patch", "spackle", "wall"] }
},
{
  id: "roompaint", grp: "fix", title: "Paint a Room", short: "Walls, not canvases", mins: 120, e: 3,
  voice: "Prep is most of the job. The painting part is the victory lap.",
  callouts: ["Drop cloth and painter's tape.", "Angled brush: cut in a 2 to 3 inch band at edges.", "Roller: W pattern, then smooth.", "Keep a wet edge. Roll into fresh paint."],
  steps: ["Move furniture out or to the middle. Cover with a drop cloth.", "Fill holes, sand, and wipe the walls.", "Tape trim if you need to. Take off outlet covers.", "Cut in: angled brush, 2 to 3 inch band along the ceiling, corners, and trim.", "Roll while the cut-in edge is still wet. W or M shape, then fill in with straight passes.", "Work top to bottom, one section at a time, always rolling back into wet paint.", "Let it dry, then a second coat. Pull tape while the last coat is still a little soft."],
  shortcut: "Do one wall at a time, cut in then roll. Split it across days on low-energy weeks; nobody's timing you.",
  avoid: ["Don't let the roller go dry and keep pushing. Reload.", "Don't skip ventilation. Open a window."],
  sources: [["Consumer Reports: How to Paint a Room", "https://www.consumerreports.org/home-garden/paints/how-to-paint-a-room-a2623621728/"], ["Sherwin-Williams: How to Paint a Room", "https://www.sherwin-williams.com/homeowners/education/JustforStarters/sw-video-jfs-paint-room"]],
  m: { ...H, kw: ["paint a room", "paint walls", "painting walls", "roller", "repaint"] }
},
{
  id: "carcheck", grp: "fix", title: "Basic Car Checks", short: "Five minutes, once a month", mins: 10, e: 1,
  voice: "Cars warn you quietly before they fail loudly. Listen to the quiet part.",
  callouts: ["Tire gauge: check cold, including the spare.", "Door sticker: the right tire pressure.", "Oil dipstick: between the two marks.", "Washer fluid and lights."],
  steps: ["Monthly, before driving (tires cold): check all tire pressures with a gauge.", "Match the number on the driver's door sticker, not the tire sidewall.", "Oil: park level, engine off a few minutes. Pull the dipstick, wipe, push it in, pull again.", "Oil should sit between the low and full marks. Low? Add a little at a time and recheck.", "Top off washer fluid.", "Walk around with lights on: headlights, brake lights, turn signals.", "Dashboard warning light on? Look it up in the owner's manual today, not next month."],
  shortcut: "Keep a cheap tire gauge in the glove box. Gas stations have air; you bring the truth.",
  avoid: ["Don't check tire pressure right after a long drive. Warm tires read high.", "Don't open a hot radiator cap."],
  sources: [["NHTSA: Tire Safety", "https://www.nhtsa.gov/vehicle-safety/tires"], ["Consumer Reports: Check Engine Oil", "https://www.consumerreports.org/cars/car-repair-maintenance/how-to-check-car-engine-oil-a7618306432/"]],
  m: { kw: ["car", "tire pressure", "oil", "car check", "car maintenance", "dipstick"] }
},
{
  id: "mow", grp: "fix", title: "Mowing and Yard Basics", short: "Healthier lawn, less work", mins: 45, e: 2,
  voice: "Mow high, mow often enough, and the grass does half the work.",
  callouts: ["Never cut more than one-third of the blade.", "Sharp blade: clean cut, not torn tips.", "Leave clippings. Free fertilizer.", "Mow dry grass. Wet is slippery."],
  steps: ["Walk the yard first. Pick up sticks, toys, rocks.", "Set the height so you remove no more than one-third of the grass blade.", "Mow when the grass is dry.", "Leave clippings on the lawn unless they clump.", "Change direction each time so the grass doesn't lean one way.", "Stop the engine before clearing a clog. Disconnect the spark plug wire before touching the blade.", "Sharpen the blade once or twice a season."],
  shortcut: "The one-third rule means taller grass needs mowing less often per inch, and shades out weeds. Raise the deck.",
  avoid: ["Don't scalp it short to mow less. It backfires.", "Don't mow slopes up and down with a riding mower. Go across, or use a push mower per the manual."],
  sources: [["Iowa State Extension: Mowing Height and Frequency", "https://yardandgarden.extension.iastate.edu/faq/it-true-i-can-mow-less-often-if-i-cut-grass-really-short"], ["Illinois Extension: Mowing Your Lawn", "https://extension.illinois.edu/lawns/mowing-your-lawn"], ["Arkansas Extension: Mowing Your Lawn", "https://uaex.uada.edu/publications/PDF/FSA-6023.pdf"]],
  m: { ...H, kw: ["mow", "mowing", "lawn", "grass", "yard"] }
},
{
  id: "button", grp: "make", title: "Sew a Button", short: "Needle, thread, five minutes", mins: 15, e: 1,
  voice: "The gateway sewing skill. After this, small rips stop being trash.",
  callouts: ["Needle and about 18 inches of thread, knotted.", "Toothpick under the stitches for slack.", "X pattern on four-hole buttons.", "Wrap the stitches, then knot on the inside."],
  steps: ["Thread the needle, pull the ends even, knot them together.", "From the inside of the fabric, push up where the button goes.", "Go up through one hole and down through the opposite one.", "Lay a toothpick across the button and stitch over it. That leaves room for the buttonhole.", "Repeat 4 to 6 times. Four holes: make an X.", "Remove the toothpick. Bring the needle up under the button and wrap the thread around the stitches a few times.", "Push the needle to the inside and knot it twice. Snip."],
  shortcut: "Same needle, same idea for a small seam rip: tiny stitches just inside the original line, on the inside of the garment.",
  avoid: ["Don't sew it flat and tight. It won't fit through the buttonhole.", "Don't use a single thread for coats. Double it."],
  sources: [["UF/IFAS: Sewing on a Button", "https://ask.ifas.ufl.edu/publication/4H414/pdf"], ["Arkansas Extension: Sewing on a Button", "https://uaex.uada.edu/publications/pdf/FSFCS241.pdf"]],
  m: { ...H, kw: ["button", "sew", "sewing", "mend", "rip", "clothes"] }
},
{
  id: "wood1", grp: "make", title: "Woodworking 1: Measure, Cut, Join", short: "Build a simple box", mins: 90, e: 2,
  voice: "Square, measured, glued, screwed. Four words and you've built furniture's grandparent.",
  callouts: ["Tape measure and pencil: mark with a V.", "Speed square for straight lines.", "Clamp the board, then cut on the waste side of the line.", "Glue plus screws, with pilot holes."],
  steps: ["Pick a first project: a simple box or a small shelf from one board.", "Measure, mark with a V, then draw the line with a square.", "Clamp the board. Cut on the waste side of the line so the piece stays full size.", "Dry-fit the parts before gluing.", "Drill pilot holes so screws don't split the wood.", "Glue the joint, clamp, then drive the screws.", "Sand smooth, edges first. Finish with oil or paint."],
  shortcut: "Many hardware stores will make straight cuts on boards you buy. Let them do the long cuts while you learn.",
  avoid: ["Don't cut on the line itself. Every cut eats a little width.", "Safety glasses on. Every cut."],
  sources: [["OSHA 3080: Hand and Power Tools", "https://www.osha.gov/sites/default/files/publications/OSHA3080.pdf"], ["OSHA: Hand and Power Tools", "https://www.osha.gov/hand-power-tools"]],
  m: { ...H, kw: ["woodworking", "wood", "build", "saw", "shelf", "box", "project"] }
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
