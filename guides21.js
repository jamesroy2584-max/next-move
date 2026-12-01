/* Next Move field guides, part 21 (v124): more Daily care. grp "care". Pets, laundry, dishes and trash, bathroom basics,
   grooming, and periods. Each one pairs with a Daily routines entry. Written for low-energy days, neurodivergent brains,
   and disabled bodies. Not medical advice. */
(() => {
const ASPD = ["ASPCA: General dog care (feeding, water, exercise)", "https://www.aspca.org/pet-care/dog-care/general-dog-care"];
const ASPC = ["ASPCA: General cat care (feeding, litter box)", "https://www.aspca.org/pet-care/cat-care/general-cat-care"];
const AVMA = ["AVMA: Pet care for owners", "https://www.avma.org/resources-tools/pet-owners/petcare"];
const CDCP = ["CDC: Ways to stay healthy around animals (handwashing, litter)", "https://www.cdc.gov/healthy-pets/about/index.html"];
const ACIL = ["American Cleaning Institute: Laundry basics", "https://cleaninginstitute.org/understanding-products/laundry"];
const ACIC = ["American Cleaning Institute: Clothes and laundry tips", "https://www.cleaninginstitute.org/cleaning-tips/clothes"];
const FS4 = ["FoodSafety.gov: 4 steps to food safety (clean, separate, cook, chill)", "https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety"];
const WAYNE = ["Wayne State University OT: Energy conservation for daily living (PDF)", "https://applebaum.wayne.edu/occupational-therapy/resources/lifestyle_-_energy_conservation_techniques_for_daily_living.pdf"];
const NIDDK = ["NIDDK: Eating, diet, and nutrition for constipation", "https://www.niddk.nih.gov/health-information/digestive-diseases/constipation/eating-diet-nutrition"];
const NIDDKT = ["NIDDK: Treatment for constipation (bowel habits)", "https://www.niddk.nih.gov/health-information/digestive-diseases/constipation/treatment"];
const MSBOW = ["National MS Society: Bowel problems", "https://www.nationalmssociety.org/understanding-ms/what-is-ms/ms-symptoms/bowel-problems"];
const NASH = ["National Autistic Society: Keeping healthy (sensory-friendly personal care)", "https://www.autism.org.uk/advice-and-guidance/physical-health/keeping-healthy"];
const NIABATH = ["National Institute on Aging: Preventing falls at home, room by room", "https://www.nia.nih.gov/health/falls-and-falls-prevention/preventing-falls-home-room-room"];
const AADN = ["American Academy of Dermatology: 11 tips for healthy nails", "https://www.aad.org/public/everyday-care/nail-care-secrets/basics/healthy-nail-tips"];
const AADS = ["American Academy of Dermatology: Tips to relieve dry skin", "https://www.aad.org/public/everyday-care/skin-care-basics/dry/dermatologists-tips-relieve-dry-skin"];
const AADH = ["American Academy of Dermatology: Healthy hair tips", "https://www.aad.org/public/everyday-care/hair-scalp-care/hair/healthy-hair-tips"];
const OWH = ["Office on Women's Health: Your menstrual cycle", "https://www.womenshealth.gov/menstrual-cycle/your-menstrual-cycle"];
const ACOG = ["ACOG: Painful periods", "https://www.acog.org/womens-health/faqs/dysmenorrhea-painful-periods"];
const FDAT = ["FDA: The facts on tampons and tampon safety", "https://www.fda.gov/consumers/consumer-updates/facts-tampons-and-tampon-safety"];

const NOTE = "Not medical advice. Your care team's plan wins.";
const M = (o) => ({ head: ["cantstart", "overwhelmed", "fine"], loc: ["home"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "self care", "self-care", "adl", "adls", "daily care", "routine", "daily routine"])] });

window.GUIDES = window.GUIDES || [];
window.GUIDES.push(
{
  id: "carepets", grp: "care", title: "Pets on a Schedule", short: "Fed, watered, and out, with no double-feeding", mins: 5, e: 1,
  voice: "Your pet runs on a clock. Borrow theirs.",
  callouts: ["Measured scoop lives in the food bin.", "Fresh water, every morning.", "A check-off card, or check it off here.", "Leash and bags by the door."],
  steps: [
    "Feed at the same times every day. Most adult dogs and cats do well on two meals. Your vet's amount wins over the bag's chart.",
    "Keep a measuring scoop in the food bin so every meal is the same size and you never guess.",
    "Not sure if they ate? Check it off in Next Move when you fill the bowl. Daily routines shows the time you did it, so nobody gets a second breakfast.",
    "Fresh water every morning, and top it up at dinner. Wash the bowls a few times a week.",
    "Dogs: out first thing, after meals, and before bed. A yard trip counts on a bad day. Keep the leash, bags, and a flashlight by the door.",
    "Cats: scoop the litter box once a day. One box per cat, plus one, is the usual rule.",
    "Fish, birds, small animals, and reptiles: feed on their schedule, and give the tank or cage a weekly check.",
    "Pet meds go in the same routine as yours. A pill pocket or a little food helps. See Giving a Pet a Pill.",
    "Wash your hands after feeding, scooping, and cleaning up.",
    "Low-energy setup: an automatic feeder or water fountain, a scoop stored in the bin, and a long-handled litter scoop so you can sit."
  ],
  shortcut: "Scoop in the bin, bowls at a set time, check it off so you know it's done.",
  avoid: ["Don't feed from memory. If you're not sure, check the time you logged.", "Don't skip the morning water. Heat makes it urgent fast.", "Don't share people food without checking it's safe. Grapes, onions, chocolate, and xylitol are common dangers."],
  sources: [ASPD, ASPC, AVMA, CDCP],
  m: M({ kw: ["feed the dog", "feed dog", "feed the cat", "feed cat", "pet", "pets", "dog", "cat", "litter", "litter box", "walk the dog", "pet food", "did i feed", "fish", "bird", "rabbit", "hamster", "reptile"] })
},
{
  id: "carelaundry", grp: "care", title: "Laundry Without the Mountain", short: "One load, start to finish, sitting where you can", mins: 20, e: 2,
  voice: "Laundry isn't a chore. It's four tiny chores wearing a trench coat.",
  callouts: ["One basket, one load.", "Pods: nothing to measure.", "A chair at the dryer.", "Fold-free bins count as put away."],
  steps: [
    "Do one load, not all of it. One load start to finish beats three loads stuck in the washer.",
    "Split it into four tasks: start the washer, move to the dryer, take it out, put it away. Each one is two to five minutes.",
    "Use pods or sheets. Nothing to measure, nothing to spill.",
    "Sort less. Most everyday clothes are fine washed together in cold water. Wash new dark items and anything that bleeds on their own the first few times.",
    "Set a phone alarm for when the washer ends so clothes don't sit wet and sour.",
    "Sit down to unload. A chair or stool by the dryer saves your back and balance.",
    "Fold-free counts. Bins for socks, underwear, and shirts are a real system.",
    "Bad day: wash just what you need for tomorrow.",
    "Sheets and towels: once a week is a common rhythm. Daily routines has an entry for it.",
    NOTE
  ],
  shortcut: "One load. Pods. Chair by the dryer. Bins, not folding.",
  avoid: ["Don't leave a wet load overnight in heat. Rewash it if it smells.", "Don't overfill the washer. Clothes need room to move to get clean.", "Don't carry a heavy basket on stairs if your balance is off. Use a smaller bag or a rolling cart."],
  sources: [ACIL, ACIC, WAYNE],
  m: M({ kw: ["laundry", "wash clothes", "washing clothes", "dryer", "washer", "clean clothes", "no clean clothes", "folding", "sheets", "towels"] })
},
{
  id: "carekitchen", grp: "care", title: "Dishes and Trash: The 10-Minute Reset", short: "Sink empty, trash out, counters clear enough", mins: 10, e: 2,
  voice: "A clear sink at night is a gift to tomorrow morning's you.",
  callouts: ["A stool at the sink.", "Soak the hard stuff.", "Air-dry in the rack.", "Spare bags in the bottom of the can."],
  steps: [
    "Set a 10-minute timer. Stop when it rings. Good enough is the goal.",
    "Sit if you can. A tall stool at the sink is a real tool, not cheating.",
    "Scrape plates into the trash, then soak anything crusty in hot soapy water. It does the work while you do the rest.",
    "Wash glasses and silverware first, then plates, then pots. Air-dry in the rack. No towel drying needed.",
    "Dishwasher? Load it as you go, and run it at night. Unloading in the morning is one small task.",
    "Wipe the counter where you cook. That's the counter that counts.",
    "Trash: tie it off when it's full or smells, and keep spare bags in the bottom of the can so the next bag is right there.",
    "Trash day: put it in Daily routines on the night before pickup.",
    "Bad day: paper plates are allowed. So is rinsing and stacking.",
    "Clean as you go, keep raw meat away from ready-to-eat food, and get leftovers in the fridge within two hours."
  ],
  shortcut: "Timer, stool, soak the hard stuff, air-dry. Trash bags live in the can.",
  avoid: ["Don't leave raw meat juices on the counter. Wipe with hot soapy water.", "Don't stand at the sink until you crash. Sit, or split it into two short rounds.", "Don't let leftovers sit out more than two hours."],
  sources: [FS4, WAYNE],
  m: M({ kw: ["dishes", "wash dishes", "dishwasher", "kitchen", "clean kitchen", "trash", "garbage", "take out the trash", "trash day", "sink", "counters"] })
},
{
  id: "caretoilet", grp: "care", title: "Bathroom Basics and Staying Regular", short: "Go on a schedule, get clean easily, stay safe", mins: 5, e: 1,
  voice: "Everybody poops. Not everybody gets the signal on time.",
  callouts: ["Grab bar and a raised seat.", "Wipes or a bidet attachment.", "A footstool helps things move.", "Water nearby, all day."],
  steps: [
    "Missing the signal is common with autism, ADHD, MS, and some meds. A scheduled bathroom break every few hours helps, even if you don't feel it.",
    "Go when you get the urge. Holding it makes constipation worse.",
    "Many people go more easily after a meal, especially breakfast. A set time helps your body learn.",
    "Put your feet on a small stool so your knees are above your hips. It makes going easier.",
    "Wiping is hard with tired hands or a stiff back? Try flushable wipes, a long-handled wiping aid, or a bidet attachment.",
    "Water and fiber keep things moving: fruit, vegetables, oats, and beans if they agree with you. Low-FODMAP? See the Low-FODMAP kitchen guides.",
    "Safety: a grab bar and a raised seat cut fall risk. Keep a night light on the path.",
    "Call your doctor about blood in your stool, black stool, a big change in habits that lasts, new leaking, or no bowel movement for several days with pain or bloating.",
    NOTE
  ],
  shortcut: "Scheduled breaks, feet on a stool, water all day, wipes or a bidet.",
  avoid: ["Don't hold it for hours.", "Don't strain hard. Change position, breathe out slowly, or try again later.", "Don't take laxatives every day without talking to your doctor."],
  sources: [NIDDK, NIDDKT, MSBOW, NASH, NIABATH],
  m: M({ kw: ["bathroom", "toilet", "poop", "constipation", "constipated", "pee", "peeing", "wiping", "bidet", "regular", "bowel", "accident", "interoception", "forget to pee", "bathroom break"] })
},
{
  id: "caregroom", grp: "care", title: "Hair, Skin, Deodorant, Nails", short: "The five-minute version that keeps you feeling human", mins: 5, e: 1,
  voice: "Nobody needs a 12-step routine. Three steps you actually do beats twelve you don't.",
  callouts: ["Deodorant where you get dressed.", "Unscented lotion in a pump bottle.", "Wide-tooth comb, or dry shampoo.", "Big-lever nail clippers."],
  steps: [
    "Keep it where you dress: deodorant, lotion, and a comb on the dresser, not the bathroom across the house.",
    "Deodorant on clean, dry skin. Night works too, and it's one less morning step.",
    "Lotion after a shower while skin is still damp. Fragrance-free is gentler and easier on sensory days.",
    "Hair: a wide-tooth comb snags less. Dry shampoo or a damp washcloth at the roots stretches the days between washes.",
    "Face: lukewarm water and a gentle cleanser, or just water. Pat dry.",
    "Nails: trim straight across, then round the corners a little. Do it after a shower, when nails are softer.",
    "Big-lever clippers or a nail file are easier with weak or shaky hands. A podiatrist can trim toenails if you can't reach or have numb feet.",
    "Shaving and facial hair: see the Facial hair guides.",
    NOTE
  ],
  shortcut: "Deodorant, lotion, comb, all on the dresser. Nails after a shower.",
  avoid: ["Don't cut cuticles. Push them back gently or leave them alone.", "Don't use hot water on dry skin. Lukewarm is kinder.", "Don't ignore a nail or foot sore that's red, warm, or not healing, especially with numb feet."],
  sources: [AADN, AADS, AADH, NASH],
  m: M({ kw: ["deodorant", "groom", "grooming", "hair", "brush hair", "comb", "skin", "lotion", "nails", "trim nails", "toenails", "face wash", "smell", "body odor"] })
},
{
  id: "careperiod", grp: "care", title: "Period Care on Hard Days", short: "Supplies ready, changed on time, cramps handled", mins: 5, e: 1,
  voice: "Your period doesn't check your energy level first. So have it ready ahead of time.",
  callouts: ["A kit in every bathroom and bag.", "Overnight pads or period underwear.", "Heat for cramps.", "Track the dates."],
  steps: [
    "Stash a small kit in each bathroom, your bag, and the car: pads or tampons, a spare pair of underwear, and wipes.",
    "Change tampons every 4 to 8 hours, and never leave one in more than 8. Use the lowest absorbency that works. Pads and cups also need regular changes.",
    "Low-energy nights: overnight pads or period underwear mean one less thing to do at 3 AM.",
    "Hands that don't grip well? Pads, period underwear, and tampons with applicators are often easier than cups or discs.",
    "Cramps: a heating pad, a warm shower, and gentle movement help many people. Ask your doctor which pain reliever is right for you.",
    "Track your dates on a calendar or in an app. Add a Dates entry for when your next one is due so you have supplies before it starts.",
    "MS or other symptoms often flare around periods for some people. Write it down. It's useful for your doctor.",
    "Get medical help right away for sudden high fever, vomiting, diarrhea, a sunburn-like rash, or feeling faint while using a tampon.",
    "Call your doctor about soaking a pad or tampon every hour for several hours, periods longer than 7 days, or pain that stops you from doing normal things.",
    NOTE
  ],
  shortcut: "Kits everywhere, change on time, overnight backup, heat for cramps.",
  avoid: ["Don't leave a tampon in overnight longer than 8 hours.", "Don't push through pain that stops your day. That's worth a doctor visit.", "Don't wait until it starts to buy supplies."],
  sources: [FDAT, OWH, ACOG],
  m: M({ kw: ["period", "periods", "menstrual", "menstruation", "pads", "tampon", "tampons", "cramps", "period underwear", "menstrual cup", "pms"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
