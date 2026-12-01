/* Next Move field guides, part 22 (v132): Mutual aid. grp "aid". Friends, family, neighbors, and community.
   Small asks, small offers, no guilt. Written for low-energy days, neurodivergent brains, and disabled bodies. */
(() => {
const BDB = ["Big Door Brigade: What is mutual aid?", "https://bigdoorbrigade.com/what-is-mutual-aid/"];
const POD = ["Mia Mingus, Bay Area Transformative Justice Collective: Pods and pod mapping worksheet", "https://batjc.wordpress.com/resources/pods-and-pod-mapping-worksheet/"];
const SPADE = ["Dean Spade, Mutual Aid: Building Solidarity During This Crisis (and the Next) (Verso, 2020)", "https://www.versobooks.com/products/2138-mutual-aid"];
const BUYN = ["The Buy Nothing Project: About", "https://buynothingproject.org/about"];
const TOOLS = ["Local Tools / Tool Library Alliance: Find a tool library", "https://localtools.org/find/"];
const CERT = ["FEMA: Community Emergency Response Team (CERT)", "https://www.fema.gov/cert"];
const PLAN = ["Ready.gov: Make a plan", "https://www.ready.gov/plan"];
const FTCC = ["FTC: Donating through crowdfunding, social media, and fundraising platforms", "https://consumer.ftc.gov/articles/donating-through-crowdfunding-and-fundraising-platforms"];
const FTCS = ["FTC: Donating safely and avoiding scams", "https://consumer.ftc.gov/features/donating-safely-and-avoiding-scams"];
const IRSG = ["IRS: Frequently asked questions on gift taxes", "https://www.irs.gov/businesses/small-businesses-self-employed/frequently-asked-questions-on-gift-taxes"];
const NIAS = ["National Institute on Aging: Sharing caregiving responsibilities", "https://www.nia.nih.gov/health/caregiving/sharing-caregiving-responsibilities"];
const NIAW = ["National Institute on Aging: Caregiver worksheets", "https://www.nia.nih.gov/health/caregiving/caregiver-worksheets"];
const MEAL = ["MealTrain.com: Organize meals for a friend", "https://www.mealtrain.com/"];
const LOTSA = ["Lotsa Helping Hands: Coordinate meals and help", "https://www.lotsahelpinghands.com/"];
const FS4 = ["FoodSafety.gov: 4 steps to food safety", "https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety"];
const U211 = ["United Way 211: Essential community services", "https://www.211.org/"];

const M = (o) => ({ head: ["overwhelmed", "anxious", "fine"], loc: ["home"], who: ["family", "alone", "strangers"], ...o, kw: [...new Set([...(o.kw || []), "mutual aid", "help", "community", "neighbors", "neighbor", "friends", "support"])] });

window.GUIDES = window.GUIDES || [];
window.GUIDES.push(
{
  id: "aidwhat", grp: "aid", title: "Mutual Aid in Plain Words", short: "What it is, and the smallest way to start", mins: 5, e: 1,
  voice: "You help me, I help you, we both get through Tuesday.",
  callouts: ["Something you have: a ride, a skill, a spare chair.", "Something you need, said out loud.", "A short list of your people.", "Small and often beats big and once."],
  steps: [
    "Mutual aid means people meeting each other's needs directly. Rides, food, rent help, a ladder, someone to sit with you at the ER. Nobody has to be a saint or an organization.",
    "It isn't charity. Charity runs one way and often has strings: prove you deserve it. Mutual aid runs both ways. Today you need, next month you give. Both count.",
    "You already do it. Lending a truck, watching a neighbor's dog, texting a friend after their appointment. This series makes it a little more deliberate.",
    "Start with what you have, not what you lack. Time, a car, a skill, a spare room, patience on the phone with insurance, or just being good at research.",
    "Disabled, broke, or tired still counts. Calling someone who's lonely, sharing a coupon, or knowing who to call is real help.",
    "Pick one small thing this week. One offer to one person, or one ask you've been putting off.",
    "If it goes well, do it again. That's the whole system. Groups, swaps, and meal trains are this, scaled up."
  ],
  shortcut: "One offer or one ask this week. That's mutual aid.",
  avoid: ["Don't wait until you have enough to give. Small counts.", "Don't keep score down to the dollar. Over time it evens out, or it doesn't, and that's fine too.", "Don't take on everyone's crisis. Your capacity is real. See Helping Without Burning Out."],
  sources: [BDB, SPADE],
  m: M({ head: ["fine", "bored"], kw: ["what is mutual aid", "solidarity", "help each other", "giving back", "volunteer"] })
},
{
  id: "aidask", grp: "aid", title: "Asking for Help", short: "Make it small, specific, and easy to say no to", mins: 5, e: 1,
  voice: "Vague asks get vague help. Specific asks get groceries.",
  callouts: ["One clear thing: what, when, where.", "An easy out, so no feels safe.", "Send it to someone who's good at that thing.", "Say thanks, then let it go."],
  steps: [
    "Pick one thing. Not \"I'm struggling.\" Try \"Could you pick up my prescription Thursday?\" Specific asks are easier to say yes to.",
    "Match the ask to the person. The friend with the truck gets the moving ask. The friend who loves phone calls gets the lonely-evening ask. See Map Your People.",
    "Add an easy out. \"Totally fine if not.\" It makes yes feel like a choice and no feel safe, and people say yes more when no is allowed.",
    "Give the details up front: time, place, what it involves, how long. A yes shouldn't turn into ten follow-up questions.",
    "Use the message builder below if words are hard. It writes the text, and you send it.",
    "If they say no, it's about their week, not your worth. Ask someone else, or ask again later.",
    "Thank them once, warmly. You don't owe a speech or a matching favor right away.",
    "Chronic illness note: ask on a good day for the bad days. \"If I text you 'flare,' could you bring soup?\" Pre-arranged help takes no energy when you need it."
  ],
  shortcut: "\"Could you [one thing] [when]? Totally fine if not.\"",
  avoid: ["Don't apologize three times. One thank-you does more.", "Don't hint and hope. People can't read it, especially if they're autistic or ADHD too.", "Don't wait until it's an emergency. Small asks early keep things small."],
  sources: [BDB, NIAS],
  m: M({ head: ["overwhelmed", "cantstart", "tired", "pain"], loc: ["home", "bed"], kw: ["ask for help", "asking for help", "need help", "can't do it alone", "hard to ask", "burden", "help me"] })
},
{
  id: "aidoffer", grp: "aid", title: "Offering Help That Lands", short: "Skip \"let me know.\" Name the thing.", mins: 5, e: 1,
  voice: "\"Let me know if you need anything\" is homework. Hand them a yes instead.",
  callouts: ["A specific offer with a day.", "A yes or no question.", "Do it, don't make them manage you.", "Follow up once, later."],
  steps: [
    "\"Let me know if you need anything\" puts the work on them. Make the offer specific: \"I'm going to the store Tuesday. Want me to grab anything?\"",
    "Make it a yes or no question. Choosing is easier than inventing.",
    "Offer what you'll actually do. A small promise you keep beats a big one you drop.",
    "Ask before fixing. \"Do you want help, or do you want me to listen?\" Both are help.",
    "When they say yes, handle the details yourself. Don't make a sick or grieving person coordinate you.",
    "Drop-off beats visit when people are wiped out. Leave it at the door and text.",
    "Check in again later, when everyone else has gone quiet. Week three after a funeral or surgery is when help disappears.",
    "If they say no, believe them. Offer once more another time, then leave the door open."
  ],
  shortcut: "\"I'm doing [thing] on [day]. Want me to [specific help]?\"",
  avoid: ["Don't offer help you'll resent. It shows.", "Don't show up unannounced with a casserole and a long visit.", "Don't post their crisis on social media without asking."],
  sources: [BDB, NIAS],
  m: M({ head: ["fine", "bored"], loc: ["home", "out"], kw: ["offer help", "how to help", "help a friend", "friend is sick", "grieving friend", "what to say", "support a friend"] })
},
{
  id: "aidpod", grp: "aid", title: "Map Your People", short: "Who you can call, for what", mins: 15, e: 1,
  voice: "Most of us have two or three real people. Know who they are before you need them.",
  callouts: ["You in the middle.", "People you'd call in a crisis.", "People for one kind of help.", "Room to grow, no pressure."],
  steps: [
    "Write your name in the middle. This is based on Mia Mingus's pod mapping idea: the few people you'd actually turn to, not a whole \"community.\"",
    "Inner ring: people you'd call at 2 a.m. Two or three is normal. One is a start.",
    "Outer ring: people for one kind of help. The neighbor with the ladder, the cousin who's good with insurance, the friend who'll drive.",
    "Next to each person, write what they're good for: rides, meals, errands, talking, chores, pets, money questions, tech, emergencies.",
    "Leave empty spots. They're not failures, they're room. Maybe a neighbor, a support group, or a mutual aid group fills one later.",
    "Use the map below. It stays on this phone. When you need a ride, it shows who you marked for rides.",
    "Look at it every few months. People move, get sick, or get closer. Update it.",
    "Ask yourself the other side too: whose map are you on? Who might call you?"
  ],
  shortcut: "Two names for emergencies, one name each for rides, food, and talking. That's a working map.",
  avoid: ["Don't count followers or contacts. Count who'd show up.", "Don't put all your needs on one person, even a spouse. Spread it out so nobody burns out.", "Don't feel bad about a small map. Small and real beats big and imaginary."],
  sources: [POD, NIAW],
  m: M({ head: ["anxious", "fine", "overwhelmed", "lonely"], loc: ["home", "bed"], who: ["alone", "family"], kw: ["pod", "pod map", "pod mapping", "support network", "who can i call", "lonely", "emergency contact", "support system"] })
},
{
  id: "aidmeals", grp: "aid", title: "Run a Meal Train", short: "Feed someone after surgery, a baby, or a loss", mins: 20, e: 2,
  voice: "One organizer, one calendar, nobody gets eleven lasagnas.",
  callouts: ["One organizer, one link.", "Allergies and likes at the top.", "Drop-off window and cooler by the door.", "Disposable containers, labeled."],
  steps: [
    "Ask the person or their closest person first: do they want meals, how many days, and for how many people?",
    "One organizer keeps one calendar. A free site like MealTrain or Lotsa Helping Hands works, or a shared note.",
    "Put the important stuff at the top: allergies, diet (low-FODMAP, diabetic, vegetarian), foods they hate, kid ages, and the best drop-off time.",
    "Set a drop-off window and say whether they want visits. Default to no visits. A cooler by the door makes it easy.",
    "Every few days is often better than every day. Leftovers stretch.",
    "Food safety: keep hot food hot and cold food cold, and label each dish with what's in it and the date. Disposable containers mean nobody has to return dishes.",
    "Not a cook? Grocery delivery, a gift card for takeout, or paper plates and trash bags count.",
    "Organizer: send one reminder the day before. Keep the group posted so the person doesn't have to."
  ],
  shortcut: "One calendar link, allergies at the top, drop-off only, labeled containers.",
  avoid: ["Don't skip the allergy line. It's the most important line.", "Don't bring a meal and stay for two hours.", "Don't let it stop cold after week one if they still need it. Taper instead."],
  sources: [MEAL, LOTSA, FS4],
  m: M({ head: ["fine"], loc: ["home"], kw: ["meal train", "bring food", "casserole", "after surgery", "new baby", "funeral food", "food for a friend", "meal calendar"] })
},
{
  id: "aidfam", grp: "aid", title: "Share Care in the Family", short: "Split the load so one person doesn't break", mins: 20, e: 2,
  voice: "One person shouldn't be the whole team.",
  callouts: ["A calm meeting, not a crisis call.", "Who's best at what.", "One shared notebook or list.", "Breaks are on the schedule."],
  steps: [
    "Meet when it's calm, not mid-emergency. Include the person who needs care if they can join. Ask what they want, not just what they need.",
    "List the jobs: rides, meds, appointments, meals, bills, paperwork, house and yard, company, and being the one who calls the doctor.",
    "Name a main caregiver, usually whoever lives closest. Then everyone else picks jobs that fit their skills and distance.",
    "Far away still helps: paying bills online, insurance calls, research, scheduling, or a weekly phone visit.",
    "Keep one shared notebook or list: meds, doctors, insurance, contacts, and who's doing what. Everyone can see it.",
    "Put breaks on the schedule for the main caregiver. A free afternoon every week is a job someone else takes.",
    "Check the plan every few months, or when anything changes. Needs grow, and people's lives change.",
    "If it's you who needs care, you can still run this meeting. You know best what helps."
  ],
  shortcut: "List the jobs, give each one a name, keep one shared list, schedule the caregiver's break.",
  avoid: ["Don't let it default to whoever complains least. That's usually the person closest to breaking.", "Don't make decisions about someone without them if they can take part.", "Don't keep score between siblings in public. Talk it out privately."],
  sources: [NIAS, NIAW],
  m: M({ head: ["overwhelmed", "anxious"], who: ["family"], kw: ["caregiving", "caregiver", "aging parent", "sick parent", "family care", "siblings", "care plan", "respite"] })
},
{
  id: "aidneigh", grp: "aid", title: "Get to Know the Neighbors", short: "The people closest to you in a storm", mins: 10, e: 1,
  voice: "When the power's out, the neighbor is closer than the cavalry.",
  callouts: ["A wave and a name.", "A shared phone list.", "Who might need a check-in.", "A small, easy first favor."],
  steps: [
    "Start tiny: a wave, then a name. \"I'm next door. What's your name?\" That's the whole first step.",
    "Low-pressure openers: offer extra tomatoes, return a stray trash can, ask about their dog, or ask a question about the street.",
    "Swap numbers with one or two neighbors. \"If something happens at my place while I'm out, could you text me?\" Most people say yes.",
    "Notice who might need a check-in in a freeze, heat wave, or outage: older neighbors, people on oxygen or home medical equipment, families with babies, people who live alone.",
    "Offer a small, easy favor first. Bringing in packages, lending a tool, or watering plants. Trust builds through little things.",
    "Starting a street group chat? Keep it to safety, lost pets, borrowing, and help. Set that rule at the start.",
    "Introvert, autistic, or low-energy? A note in the mailbox with your name and number counts."
  ],
  shortcut: "One neighbor, one name, one phone number.",
  avoid: ["Don't let the group chat turn into a complaint board. That kills it fast.", "Don't share someone's medical needs without their OK.", "Don't push. Some people want to be left alone, and that's fine."],
  sources: [PLAN, CERT],
  m: M({ head: ["fine", "bored", "lonely"], loc: ["home", "out"], who: ["strangers", "family"], kw: ["neighbors", "meet neighbors", "neighborhood", "street", "group chat", "know my neighbors"] })
},
{
  id: "aidstorm", grp: "aid", title: "Block Check-In Plan", short: "Freeze, heat, outage: who checks on who", mins: 20, e: 2,
  voice: "Make the plan on a nice day. Use it on a bad one.",
  callouts: ["A short phone or text tree.", "Who has a generator, a chainsaw, or a truck.", "Who needs checking first.", "A meeting spot if phones are down."],
  steps: [
    "Pick 4 to 10 nearby households. A street or a floor is plenty.",
    "Make a phone tree: each household checks on one or two others after a storm, freeze, heat wave, or outage.",
    "List who has what, with permission: generator, chainsaw, truck, ladder, medical training, gas stove, spare water.",
    "List who needs checking first, with permission: people on oxygen or medical equipment, insulin that needs cold storage, mobility limits, babies, people living alone.",
    "Agree on a meeting spot and a signal if phones are down. A front porch, a mailbox flag, or a sign in the window saying OK or HELP.",
    "Keep a paper copy. Phones die in outages.",
    "Generator safety: outside only, far from windows and doors. Carbon monoxide kills, and it happens every big outage.",
    "Want more? FEMA's free CERT training teaches basic disaster response for neighbors."
  ],
  shortcut: "Phone tree, needs list, who-has-what list, a meeting spot, all on paper.",
  avoid: ["Don't run a generator or grill indoors or in a garage. Ever.", "Don't promise more than you can do in a crisis. Say what you can actually offer.", "Don't post the needs list publicly. Keep it in the group."],
  sources: [PLAN, CERT],
  m: M({ head: ["anxious", "fine"], loc: ["home"], kw: ["storm", "freeze", "winter storm", "power outage", "heat wave", "hurricane", "phone tree", "check on neighbors", "disaster plan", "generator"] })
},
{
  id: "aidshare", grp: "aid", title: "Share, Swap, Borrow", short: "Buy Nothing groups, tool libraries, and lending", mins: 10, e: 1,
  voice: "Nobody needs to own a ladder they use twice a year.",
  callouts: ["A Buy Nothing or free group.", "A tool library or Library of Things.", "A lending list with your neighbors.", "Return it better than you got it."],
  steps: [
    "Buy Nothing groups let neighbors give and ask for stuff for free. Search for your town's group, or use the Buy Nothing app.",
    "Tool libraries lend tools like a library lends books. Check your public library's catalog for \"Library of Things\" or \"tools,\" or the Local Tools map.",
    "Start a lending list with friends or neighbors: who has a pressure washer, a tile saw, a wheelchair, a shower chair, a canning pot.",
    "Medical equipment gets passed around a lot. Canes, walkers, shower chairs, and grab bars often sit unused in someone's garage.",
    "When you borrow: agree on a return date, return it clean and on time, and replace anything you break or use up.",
    "When you lend: lend what you can afford to lose, and say if something's fragile or quirky.",
    "Giving away? Post a clear photo, say pickup only, and put it on the porch so nobody has to meet."
  ],
  shortcut: "Check Buy Nothing and the library before buying.",
  avoid: ["Don't lend what you'd be heartbroken to lose.", "Don't borrow and ghost. Late is OK if you say so.", "Don't pass on recalled baby gear or car seats. Check first."],
  sources: [BUYN, TOOLS],
  m: M({ head: ["fine", "bored"], loc: ["home", "out"], kw: ["buy nothing", "free stuff", "swap", "borrow", "lend", "tool library", "library of things", "free group", "give away"] })
},
{
  id: "aidmoney", grp: "aid", title: "Money Help Without Wrecking It", short: "Give, lend, or crowdfund, safely", mins: 10, e: 1,
  voice: "Give what you can let go of. Then actually let it go.",
  callouts: ["Give it instead of lending it.", "Pay the bill directly.", "Crowdfunding: know who's asking.", "Never gift cards, wires, or crypto."],
  steps: [
    "Between friends and family, give it instead of lending it when you can. Only give what you can afford never to see again. Loans between friends sour more friendships than anything.",
    "If it has to be a loan, write down the amount, the plan, and the date. Simple and kind beats vague and awkward.",
    "Paying a bill directly (a utility, rent, or pharmacy) can feel easier for both of you than handing over cash.",
    "Pooling money for someone? One trusted person collects it, and everyone sees where it goes.",
    "Crowdfunding: give to people you actually know. If a friend shared it, ask them who's behind it. Reverse-search the photos. Copied stories are a common scam.",
    "Crowdfunding gifts to a person aren't tax deductible. If that matters, give to a registered charity.",
    "Gift tax isn't an issue for normal help. In 2026 you can give up to $19,000 per person a year without filing anything, and paying someone's medical bills directly doesn't count.",
    "Red flags: someone rushing you, or asking for gift cards, wire transfers, crypto, or payment app transfers to a stranger. That's a scam."
  ],
  shortcut: "Give, don't lend. Pay the bill directly. Only crowdfund people you know.",
  avoid: ["Don't give money you need for your own rent or meds.", "Don't send money to someone you've only met online.", "Don't bring up old loans at family dinners."],
  sources: [FTCC, FTCS, IRSG],
  m: M({ head: ["anxious", "fine"], kw: ["lend money", "loan to friend", "gofundme", "crowdfunding", "pay a bill for someone", "money help", "help with rent", "donate", "gift tax"] })
},
{
  id: "aidgroup", grp: "aid", title: "Join or Start a Mutual Aid Group", short: "Find one nearby, or start tiny", mins: 15, e: 2,
  voice: "Start with five people and one job. Grow only if it works.",
  callouts: ["Search what's already near you.", "One clear job to start.", "Simple ways to ask and offer.", "Privacy rules from day one."],
  steps: [
    "Look first. Search \"mutual aid\" plus your town or county, check local Facebook groups, churches, libraries, food pantries, and disability groups. Calling 211 can point you to local services too.",
    "Join before you start something. Existing groups need drivers, cooks, phone people, and folks who are good at spreadsheets.",
    "Starting one? Pick one job: a weekly grocery run, a ride list, a little free pantry, a check-in call list. One job done well beats ten done badly.",
    "Keep asking and offering simple. A shared form or a group chat with two rules: say what you need or what you can give, plus a when.",
    "Don't ask people to prove need. No ID, no income checks, no sad stories required. That's what makes it mutual aid and not charity.",
    "Protect privacy. Keep names, addresses, and health details in as few hands as possible. Ask before sharing anything.",
    "Share the work. Rotate tasks, have a backup for every job, and let people step back without guilt.",
    "Check in every couple of months: is this still working, and is anyone burning out?"
  ],
  shortcut: "Find what exists and join. Or start with five people and one job.",
  avoid: ["Don't make it depend on one person. When they burn out, it dies.", "Don't collect more personal info than you need.", "Don't handle big money casually. If donations grow, get help setting it up properly."],
  sources: [BDB, SPADE, U211],
  m: M({ head: ["fine", "bored"], loc: ["home", "out"], who: ["strangers", "family"], kw: ["mutual aid group", "start a group", "community group", "volunteer", "food pantry", "little free pantry", "organize", "211"] })
},
{
  id: "aidlimits", grp: "aid", title: "Helping Without Burning Out", short: "Your capacity is real. Plan around it.", mins: 5, e: 1,
  voice: "You can't pour from a cup that's on the floor.",
  callouts: ["Know your yes for this week.", "A no that's kind and short.", "Rest is part of the work.", "Receiving counts as taking part."],
  steps: [
    "Decide your yes for the week ahead of time. Maybe one ride and one meal. When it's used up, you're done, guilt-free.",
    "Have a short, kind no ready: \"I can't this week, but I hope it works out.\" No reasons needed.",
    "Offer smaller instead of nothing. \"I can't drive, but I can make the calls.\"",
    "Watch the warning signs: dreading texts, resentment, worse sleep, flares, or helping just to avoid your own stuff.",
    "Disabled or chronically ill? Plan help around your energy. Phone and computer tasks, sharing info, or company from the couch count fully.",
    "Rest is part of mutual aid. Groups that last let people step back and come back.",
    "Letting others help you is part of it too. Being only the helper isn't mutual. See Receiving Help Without Guilt."
  ],
  shortcut: "Set this week's yes in advance. Stop when it's used.",
  avoid: ["Don't say yes to escape the guilt of saying no.", "Don't make yourself the only person someone can call. Bring in others.", "Don't skip your own meds, meals, or rest to help someone else."],
  sources: [SPADE, NIAS],
  m: M({ head: ["tired", "overwhelmed", "pain"], loc: ["home", "bed"], who: ["alone", "family"], kw: ["burnout", "too much", "saying no", "boundaries", "compassion fatigue", "caregiver burnout", "overcommitted", "people pleasing"] })
},
{
  id: "aidrecv", grp: "aid", title: "Receiving Help Without Guilt", short: "You're not a burden. You're taking a turn.", mins: 5, e: 1,
  voice: "Needing help is your turn in the rotation, not a moral failure.",
  callouts: ["Say thanks, once.", "You give in other ways.", "Let them feel useful.", "Your turn to give comes back."],
  steps: [
    "Notice the guilt, then put it down. Everyone needs help at some point. Right now it's your turn.",
    "Say thanks once, warmly. \"This really helped. Thank you.\" That's enough. You don't owe a matching favor this week.",
    "You give in other ways: listening, sharing what you know, remembering birthdays, being funny, or knowing which form to fill out.",
    "Let people help their way. If they bring the wrong snack, still say thank you. The point was the care.",
    "Helping makes people feel useful. Saying yes gives them that.",
    "If shame gets loud, picture a friend in your spot. You'd help them without a second thought. Give yourself the same deal.",
    "When you're up again, pass it on. To them, or to someone else. It all goes back in the pot."
  ],
  shortcut: "Say \"Thank you, this helped.\" Then let it be enough.",
  avoid: ["Don't turn down help just to look fine. People can tell.", "Don't rush to pay it back. That can turn a gift into a debt.", "Don't hide that you're struggling from everyone. Pick one person."],
  sources: [BDB, SPADE],
  m: M({ head: ["anxious", "overwhelmed", "tired", "pain"], loc: ["home", "bed"], who: ["alone", "family"], kw: ["burden", "guilt", "accept help", "receiving help", "shame", "feel like a burden", "owe them", "pride"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
