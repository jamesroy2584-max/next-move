/* Next Move field guides, part 24 (v188): cleaning. grp "care". Pairs with the Cleaning schedule in Daily routines.
   Written for anyone: the plain way first, then an easier way for low-energy or sore days. Not medical advice. */
(() => {
const NPR5 = ["NPR Life Kit: How to clean when you don't have the energy (KC Davis, Five Things)", "https://www.npr.org/2023/05/20/1177366786/how-to-clean-when-you-dont-have-the-energy"];
const RS5 = ["Real Simple: The 5 Things Tidying Method", "https://www.realsimple.com/the-5-things-tidying-method-8646127"];
const WAYNE = ["Wayne State University OT: Energy conservation for daily living (PDF)", "https://applebaum.wayne.edu/occupational-therapy/resources/lifestyle_-_energy_conservation_techniques_for_daily_living.pdf"];
const CMAMA = ["Clean Mama: The complete cleaning schedule (one focus a day)", "https://cleanmama.com/complete-clean-mama-cleaning-schedule/"];
const WABLEACH = ["Washington State Department of Health: Dangers of mixing bleach with cleaners", "https://doh.wa.gov/community-and-environment/contaminants/bleach-mixing-dangers"];
const EPAMOLD = ["US EPA: A brief guide to mold, moisture, and your home", "https://www.epa.gov/mold/brief-guide-mold-moisture-and-your-home"];
const EPAAIR = ["US EPA: Care for your air, a guide to indoor air quality", "https://www.epa.gov/indoor-air-quality-iaq/care-your-air-guide-indoor-air-quality"];
const FS4 = ["FoodSafety.gov: 4 steps to food safety (clean, separate, cook, chill)", "https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety"];
const FSCOLD = ["FoodSafety.gov: Cold food storage chart (leftovers 3 to 4 days)", "https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts"];
const PSTINY = ["Public Storage: Storage tips for tiny houses", "https://www.publicstorage.com/blog/organizing/storage-tips-for-tiny-houses.html"];
const M = (o) => ({ head: ["cantstart", "overwhelmed", "fine"], loc: ["home"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "clean", "cleaning", "chores", "housework", "cleaning schedule", "routine"])] });
window.GUIDES.push(
{
  id: "cleanlow", grp: "care", title: "Cleaning on a Low-Energy Day", short: "Five things, one at a time, stop whenever", mins: 15, e: 1,
  voice: "A messy room is five piles wearing a trench coat.",
  callouts: ["A bag for trash.", "Dishes to the sink.", "A basket for laundry.", "One box for things with no home."],
  steps: [
    "Pick one room, or one corner of it. Not the whole house.",
    "Trash first. Walk the space with a bag and grab only trash. Ignore everything else.",
    "Dishes next. Gather them to the sink. Washing them is a separate job.",
    "Laundry. Clothes and towels go in a basket, and the basket goes by the washer.",
    "Things that have a home: put them back, one section of the room at a time.",
    "Things with no home: one box. Deciding about them can be a different day.",
    "Stop when you're done or when you're out of energy. Both count. The next step is still there tomorrow.",
    "Easier way: one category a day. Trash on Monday is a real win.",
    "Easier way: sit and sort. Bring the basket to the couch instead of walking the room five times.",
    "Not today is allowed. In Daily routines, tap Not today on one routine, or Rough day to rest all of today's chores. Meds, food, and pets stay on."
  ],
  shortcut: "Trash, dishes, laundry, things with a home, things without. One at a time. Stop when you want.",
  avoid: ["Don't sort and clean at the same time. One category over the whole space, then the next.", "Don't treat it as a moral test. A messy room means you've had a lot going on.", "Don't push through a crash to finish. Half today and half tomorrow is still done."],
  sources: [NPR5, RS5, WAYNE, CMAMA],
  m: M({ kw: ["messy", "mess", "tidy", "tidying", "five things", "5 things", "declutter", "low energy cleaning", "too tired to clean", "overwhelmed by mess", "rough day"] })
},
{
  id: "cleanbath", grp: "care", title: "Bathroom Quick Clean", short: "Spray, wait, wipe, about 15 minutes", mins: 15, e: 2,
  voice: "The spray does the scrubbing if you let it sit.",
  callouts: ["Fan on, door open.", "Spray everything first.", "Mirror and sink while it soaks.", "Toilet brush, inside last."],
  steps: [
    "Fan on or a window open. Small rooms fill with fumes fast.",
    "Clear the counter: things back in the cabinet or into a basket.",
    "Spray the shower, tub, sink, and the outside of the toilet. Leave it for the time on the label, usually 5 to 10 minutes.",
    "While it sits: mirror, then the counter and sink.",
    "Toilet, top to bottom: tank, handle, seat, base. Brush the inside last.",
    "Shower and tub: wipe or scrub, then rinse.",
    "Floor last: sweep, then a quick wipe around the toilet.",
    "Towels and bath mat go to the laundry.",
    "Between cleans: run the fan during showers and for a while after, and squeegee the walls. It keeps mildew from coming back.",
    "Easier way: let the spray soak while you sit down. Long-handled scrubbers and brushes mean less bending, and a shower stool works for the tub.",
    "Easier way: one thing a day. Toilet today, shower another day. It all counts."
  ],
  shortcut: "Fan on. Spray it all, let it sit. Mirror, sink, toilet, shower, floor.",
  avoid: ["Never mix bleach with ammonia, vinegar, toilet bowl cleaner, or other cleaners. It makes toxic gas.", "Don't use strong cleaners with the door shut. Fan on, door open.", "Don't stand on the tub edge to reach high spots."],
  sources: [WABLEACH, EPAMOLD, WAYNE],
  m: M({ kw: ["bathroom", "clean bathroom", "toilet", "clean toilet", "shower", "clean shower", "tub", "mirror", "mildew", "bathroom sink"] })
},
{
  id: "cleankitchen", grp: "care", title: "Kitchen Quick Clean", short: "Top to bottom, about 15 minutes", mins: 15, e: 2,
  voice: "Clean the counter you use. The rest can wait.",
  callouts: ["Microwave: steam, then wipe.", "Stovetop, once it's cool.", "Fronts and handles.", "Floor last."],
  steps: [
    "Dishes away or in the sink first, so you have room to work.",
    "Microwave: a bowl of water with a slice of lemon, 3 minutes on high, then 5 more with the door shut. Wipe it out.",
    "Stovetop: let it cool. Spray, let it sit, wipe. Burner grates can soak in the sink.",
    "Fronts and handles: fridge, microwave, oven, and the cabinets near the stove. These get the most hands.",
    "Counters: clear, spray, wipe. Hot soapy water handles most of it.",
    "Sink: scrub, rinse, and swap in a clean sponge or dishcloth.",
    "Fridge check on the way past: leftovers keep about 3 to 4 days. Older than that goes.",
    "Floor last, since crumbs fall while you clean.",
    "Easier way: a tall stool at the counter. Carry small things like the toaster to the table and wipe them sitting down.",
    "Easier way: one zone. Just the stovetop is a full win."
  ],
  shortcut: "Dishes away, microwave steam, stovetop, handles, counters, sink, floor.",
  avoid: ["Never mix bleach with other cleaners.", "Don't reuse a cloth that wiped raw meat juice. Wash it hot.", "Don't let grease build up around the burners. It can catch fire."],
  sources: [FS4, FSCOLD, WABLEACH],
  m: M({ kw: ["kitchen", "clean kitchen", "stove", "stovetop", "microwave", "clean microwave", "counters", "fridge", "clean fridge", "oven"] })
},
{
  id: "cleansmall", grp: "care", title: "Small Spaces: Keeping It All Together", short: "Tiny house, studio, RV, or dorm", mins: 10, e: 1,
  voice: "In a small place everything's on display. That's also why it cleans fast.",
  callouts: ["Walls and hooks, not the floor.", "One home for every thing.", "One caddy for supplies.", "Fan and window for moisture."],
  steps: [
    "Everything gets one home. If a new thing has no home yet, find it one before it comes in.",
    "One in, one out. New shoes in, old shoes into the donate bag.",
    "Keep the donate bag in the car so it actually leaves.",
    "Use the walls: hooks, shelves, a pegboard, over-door racks. Floors and counters stay clear.",
    "Daily stuff within reach. Seasonal stuff up high or under the bed, in labeled bins.",
    "One cleaning caddy: all-purpose spray, microfiber cloths, a scrub brush, and gloves. A cordless stick vacuum on a wall hook.",
    "The daily reset matters more here. Ten minutes a day keeps a small place from tipping over.",
    "Moisture builds fast in small spaces from cooking, showers, and just breathing. Run the fans, crack a window, and wipe condensation off the windows. Indoor humidity ideally stays between 30 and 50 percent.",
    "Shrink the schedule: turn on Small place in the Cleaning schedule. Three area days instead of six.",
    "The storage pile needs a spot and a day, or it becomes furniture.",
    "Easier way: a rolling cart for supplies, and a grabber for under the bed."
  ],
  shortcut: "One home for everything, one in one out, walls not floors, one caddy, fans on.",
  avoid: ["Don't buy storage before you declutter. Bins full of things you don't use are still clutter.", "Don't ignore window condensation or a musty smell. Dry damp spots within a day or two.", "Don't block the door or the path to the bed with storage."],
  sources: [PSTINY, EPAMOLD, EPAAIR],
  m: M({ kw: ["tiny house", "tiny home", "small space", "small apartment", "studio", "rv", "camper", "dorm", "storage", "organize", "one in one out", "condensation", "humidity"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
