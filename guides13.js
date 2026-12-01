/* Next Move field guides, part 13: Quiet resistance. grp "resist". Peaceful, legal pushback, adapted from the organization-interference half of a 1944 public-domain resistance manual. The physical-damage half is left out on purpose. */
(() => {
const OSS = ["Project Gutenberg: Simple Sabotage Field Manual (OSS, 1944, public domain)", "https://www.gutenberg.org/files/26184/26184-h/26184-h.htm"];
const NOR = ["Global Nonviolent Action Database: Norwegian teachers prevent Nazi takeover of education, 1942", "https://nvdatabase.swarthmore.edu/content/norwegian-teachers-prevent-nazi-takeover-education-1942"];
const NOR2 = ["BBC Witness History: Norway's teacher resistance in World War Two", "https://www.bbc.co.uk/programmes/w3ct8r3v"];
const NLRB = ["NLRB: What's the law? (concerted activity, strikes, protest)", "https://www.nlrb.gov/about-nlrb/rights-we-protect/whats-law"];
const NLRBS = ["NLRB: Unprotected strikes include slowdowns and partial strikes", "https://www.nlrb.gov/about-nlrb/rights-we-protect/the-law/discriminating-against-employees-because-of-their-union"];
const OSHA = ["OSHA: Workers' right to refuse dangerous work", "https://www.osha.gov/workers/right-to-refuse"];
const OSHAR = ["OSHA: Workers have rights (30-day retaliation deadline, PDF)", "https://www.osha.gov/sites/default/files/publications/OSHA4262.pdf"];
const PIA = ["FOIA.gov: Request federal records", "https://www.foia.gov/"];
const PIA2 = ["NFOIC: State open-records laws and help", "https://www.nfoic.org/"];
const ACLU = ["ACLU: Protesters' rights", "https://www.aclu.org/know-your-rights/protesters-rights"];
const ACLUP = ["ACLU: Protecting your privacy while protesting", "https://www.aclu.org/no-kings-know-your-rights"];
const VOTE = ["Vote.gov: Register and find your state's rules", "https://vote.gov/"];
const VOTE2 = ["USA.gov: Absentee voting and voting by mail", "https://www.usa.gov/absentee-voting"];
const CFPB = ["CFPB: Submit a complaint (banks, loans, credit, debt collectors)", "https://www.consumerfinance.gov/complaint/"];
const FTC = ["FTC: Report fraud and bad business practices", "https://reportfraud.ftc.gov/"];
const TXAG = ["USA.gov: State consumer protection offices", "https://www.usa.gov/state-consumer"];
const RENT = ["HUD: Tenant rights by state", "https://www.hud.gov/topics/rental_assistance/tenantrights"];
const TLHR = ["LawHelp.org: Free legal aid by state", "https://www.lawhelp.org/"];
const DRC = ["National Association for Community Mediation: find a center", "https://www.nafcm.org/"];

const RULES = "Ground rules for every guide here: peaceful, legal, and aimed at the system, not at the people stuck working inside it.";
const R = (o) => ({ head: ["anxious", "overwhelmed", "fine"], loc: ["home", "work"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "resist", "resistance", "oppressed", "oppression", "unfair", "injustice", "push back", "pushback", "sabotage", "saboteur", "protest", "nonviolent", "peaceful resistance", "noncooperation"])] });

window.GUIDES = window.GUIDES || [];
window.GUIDES.push(
{
  id: "resstart", grp: "resist", title: "Quiet Resistance: Start Here", short: "The 1944 manual, flipped to peaceful and legal", mins: 4, e: 1,
  voice: "In 1944 the government handed ordinary people a manual for slowing down an occupying power with no weapons at all. Half of it is about breaking things. We skipped that half. The other half still works.",
  callouts: ["The 1944 manual.", "Sign your real name.", "Many hands, same day.", "Pick your setting."],
  steps: [
    "What it was. A short wartime manual for \"citizen saboteurs\" in occupied countries. Its best section is about gumming up organizations: meetings, paperwork, and rules. That section is what these guides adapt.",
    "What we left out. Anything that damages property, hurts people, or puts anyone in danger. That isn't peaceful, it's usually a crime, and it hands the other side an excuse.",
    "Rule 1: Peaceful. No harm to people, animals, or property. Not even \"just a little.\"",
    "Rule 2: Legal and open. The strongest resistance is the kind you can sign your name to. It's hard to punish someone for following the rules out loud.",
    "Rule 3: Together. One person is a target. Thousands are a movement. In 1942, about 8,000 to 10,000 of Norway's 12,000 teachers each mailed a signed letter refusing to join a government-run union. The government closed the schools, arrested about 1,000 teachers, and still gave up the plan by November.",
    "Rule 4: Aim at the system. The clerk, the shift lead, and the guy at the counter didn't write the rules. Be kind to them. Push on the policy.",
    "Pick your setting: Spot it (when it's done to you), At work, Follow the rules out loud, City hall and records, With your wallet, Landlord, Noisy neighbors, Protest safely, or From the couch.",
    "Low on energy? Start with From the couch. Small, steady, and signed beats big and burned out. " + RULES
  ],
  shortcut: "Peaceful, legal, signed, and together. Pick one setting and do one thing this week.",
  avoid: ["Don't damage anything or touch anyone's safety equipment. That's the line.", "Don't go it alone if you can help it. Find at least two others.", "Don't take it out on front-line workers. They're not the system."],
  sources: [OSS, NOR, NOR2],
  m: R({ head: ["anxious", "overwhelmed", "fine", "bored"], kw: ["start", "citizen saboteur", "simple sabotage", "field manual", "oss", "1944", "how to resist", "fight back", "what can i do", "stand up"] })
},
{
  id: "resspot", grp: "resist", title: "Spot It: When the Slowdown Is Aimed at You", short: "The manual's meeting list, used as a checklist", mins: 4, e: 1,
  voice: "Read the 1944 list of ways to wreck an organization and you'll recognize half your meetings. Usually nobody planned it. The fix is the same either way.",
  callouts: ["Everything goes to a committee.", "Meetings instead of work.", "Decided, then reopened.", "One owner, one deadline."],
  steps: [
    "Sign 1: Everything \"goes through channels\" or gets sent to a committee for \"further study.\" Nothing ever comes back.",
    "Sign 2: Long speeches, side issues, and arguments over the exact wording of minutes.",
    "Sign 3: Last meeting's decision gets reopened this meeting. Every time.",
    "Sign 4: Constant calls for \"caution,\" or questions about whether the group is even allowed to decide.",
    "Sign 5: Three people must approve what one could, paperwork multiplies, and meetings get called when real work is due.",
    "The counter: every decision gets one owner, one deadline, and one line in writing. \"Sam will do X by Friday.\"",
    "When something gets reopened: \"We decided that on the 12th. Is there new information, or should we keep moving?\" Calm voice, no blame.",
    "Usually it's fear or habit, not a plot. Treat it like a leaky pipe: fix the process, don't hunt for villains. " + RULES
  ],
  shortcut: "One owner, one deadline, in writing. Then: \"Is there new information, or do we keep moving?\"",
  avoid: ["Don't accuse anyone of sabotage. You'll be wrong most of the time, and the meeting will be about you.", "Don't fight endless process with more process."],
  sources: [OSS],
  m: R({ head: ["overwhelmed", "anxious", "scattered"], kw: ["meetings", "committee", "red tape", "bureaucracy", "nothing gets done", "stalling", "too many meetings", "paperwork", "reopened", "dysfunction", "pointless meetings", "meetings at work", "wasted time", "pointless"] })
},
{
  id: "reswork", grp: "resist", title: "At Work: Push Back Without Getting Fired", short: "What the law protects, and the one tactic it doesn't", mins: 5, e: 2,
  voice: "The manual's favorite workplace trick is the slowdown. U.S. law lets your boss fire you for it. Luckily, the protected options work better anyway.",
  callouts: ["Petition, signed together.", "Dated notes.", "Truly dangerous work.", "Go as a group."],
  steps: [
    "Protected for most private-sector workers, union or not: talking with coworkers about pay, hours, and conditions; circulating a petition; and going to the boss, a government agency, or the media together about workplace problems.",
    "Not protected: deliberate slowdowns, working only part of your tasks as a protest, and on-and-off strikes. Bosses can legally fire you for those. This is where the 1944 manual gets you in trouble.",
    "Truly dangerous work: you may refuse if there's a real risk of death or serious injury, you've asked to have it fixed, there's no time to get an inspection, and a reasonable person would agree. Tell the boss you'll work once it's fixed, and stay on site unless they send you home.",
    "Write it down. Date, time, who, what was said. Keep the notes at home or in a personal email account, not on work devices.",
    "Find two coworkers who feel the same. \"Concerted\" means more than just you, and that's where the legal protection lives.",
    "Make one clear ask: a fixed schedule, a safety repair, the pay you're owed. Vague complaints are easy to ignore.",
    "If they retaliate after a safety complaint, file with OSHA within 30 days. For the other protected activity, contact the NLRB.",
    "Not legal advice. Government workers, supervisors, and some industries have different rules. " + RULES
  ],
  shortcut: "Talk to coworkers, sign it together, write it down. Skip the slowdown; it's the one thing they can fire you for.",
  avoid: ["Don't slow down on purpose or do half your job as protest. That's unprotected.", "Don't take company files or passwords home. Your own notes are fine.", "Don't vent on social media alone. Bring it to coworkers first."],
  sources: [NLRB, NLRBS, OSHA, OSHAR],
  m: R({ head: ["anxious", "overwhelmed"], loc: ["work"], kw: ["boss", "job", "workplace", "coworkers", "underpaid", "wages", "unsafe", "union", "retaliation", "fired", "manager", "bad boss", "hostile workplace"] })
},
{
  id: "resrules", grp: "resist", title: "Follow the Rules Out Loud", short: "Written orders, real questions, and safety first", mins: 3, e: 1,
  voice: "The manual told people to demand written orders and apply every rule to the letter. Done honestly, that isn't sabotage. It's just being careful in public.",
  callouts: ["\"Can you email that?\"", "Which policy says so?", "Safety rules, every time.", "Keep your copies."],
  steps: [
    "Ask for it in writing. \"Just so I get it right, can you send that in an email?\" Bad orders rarely survive being written down.",
    "Ask which rule. \"Which policy is that from? I want to follow it correctly.\" Sometimes the answer is \"there isn't one.\"",
    "Ask real questions, not fake ones. The manual said to pretend to misunderstand. Don't. Honest questions protect you; fake confusion gets you written up.",
    "Follow safety rules all the way, every time. Nobody can fairly punish you for wearing the gear and doing the checklist.",
    "Use the official channel first: HR, the complaint form, the appeal. Then keep a copy of everything you sent and got back.",
    "Keep it personal, not a group slowdown. Being careful about your own work is fine. A coordinated go-slow is the unprotected kind (see At work).",
    "Stay pleasant. Careful and friendly is hard to argue with. Careful and snippy becomes \"attitude.\" " + RULES
  ],
  shortcut: "\"Can you put that in an email so I get it right?\" Then save the email.",
  avoid: ["Don't fake confusion or drag things out on purpose.", "Don't skip safety steps to prove a point, ever.", "Don't use rules to make life harder for coworkers. Aim at the policy."],
  sources: [OSS, NLRBS],
  m: R({ head: ["anxious", "fine"], loc: ["work", "school"], kw: ["in writing", "written orders", "policy", "rules", "malicious compliance", "work to rule", "hr", "paper trail", "document", "cya"] })
},
{
  id: "resgov", grp: "resist", title: "City Hall and Records: Make Them Show Their Work", short: "Records requests, public comment, and appeals", mins: 5, e: 2,
  voice: "Government runs on paper. Every state has an open-records law, so a lot of that paper legally belongs to you. They just need you to ask in writing.",
  callouts: ["Three minutes at the mic.", "Records request.", "Deadlines on the calendar.", "One signed letter."],
  steps: [
    "Records requests. Federal agencies use FOIA; states and cities have their own open-records laws. Send a written request to the agency's records or public information officer. In most places they can't ask why you want it.",
    "Be specific: the record, the date range, and \"electronic copies, please.\" Keep a copy of your request and proof they got it.",
    "Deadlines and appeal steps differ by state. If they delay or refuse, ask in writing which law they're relying on. NFOIC links to open-government groups that help for free.",
    "Public comment. City council, school board, and county commissioners court meetings usually allow a few minutes of comment. Sign up before it starts, write it out, read it, sit down.",
    "Appeal what you're allowed to appeal: tax appraisals, benefit denials, permits. Write the deadline on the calendar the day you get the letter.",
    "Write your representatives. One paragraph: who you are, where you live, the one thing you want, and why. Signed letters from people in their district get counted.",
    "Get decisions in writing. \"Can you send me that decision and the rule it's based on?\" " + RULES
  ],
  shortcut: "Written records request, specific dates, keep a copy.",
  avoid: ["Don't threaten or insult officials at the mic. You'll lose the room and the point.", "Don't miss appeal deadlines. They're usually short and strict.", "Don't ask for \"all records\" about everything. Narrow requests come back faster."],
  sources: [PIA, PIA2],
  m: R({ head: ["anxious", "fine", "bored"], kw: ["city hall", "government", "county", "records request", "open records", "public information", "foia", "city council", "school board", "commissioners", "appeal", "representative", "write congress", "local government"] })
},
{
  id: "resbuy", grp: "resist", title: "With Your Wallet: Customer Pushback", short: "Spend elsewhere, complain where it counts", mins: 3, e: 1,
  voice: "Companies ignore angry posts. They do not ignore regulators, chargebacks, or a lot of people quietly shopping somewhere else.",
  callouts: ["Cancel and say why.", "Honest review.", "Dispute the charge.", "Spend local."],
  steps: [
    "Move the money. Switch banks, cancel the subscription, shop somewhere else. When you cancel, say why in one sentence. Exit surveys get read.",
    "File where it counts. Banks, loans, credit reports, and debt collectors: the CFPB. Scams and bad business practices: the FTC. Local businesses: your state attorney general or consumer protection office.",
    "Billed wrong? Dispute it with your card issuer, in writing, with the receipt.",
    "Leave honest reviews. Just the facts: what happened, when, and what you asked for. Facts are harder to remove than rants.",
    "Group boycotts work best with a clear ask and an end date: \"until they fix X.\" Endless boycotts fade.",
    "Spend where it helps: local shops, co-ops, and businesses that treat people well. That's resistance too.",
    "Keep it truthful. Made-up reviews or false claims can get you sued. " + RULES
  ],
  shortcut: "Cancel and say why, file with the right agency, and dispute bad charges in writing.",
  avoid: ["Don't post fake reviews or exaggerate. Stick to what happened.", "Don't yell at the cashier. They didn't set the price."],
  sources: [CFPB, FTC, TXAG],
  m: R({ head: ["anxious", "fine", "bored"], loc: ["home", "out"], kw: ["boycott", "company", "customer", "complaint", "bank", "corporation", "refund", "scammed", "chargeback", "dispute", "price gouging", "review", "consumer"] })
},
{
  id: "resstreet", grp: "resist", title: "Protest Safely and Legally", short: "Your rights, the heat, and getting home", mins: 5, e: 3,
  voice: "Showing up in person still matters. So does getting home safe, especially in the heat with a cane.",
  callouts: ["Water and shade.", "Seat for the cane.", "Phone locked down.", "Doors stay clear."],
  steps: [
    "Where: public sidewalks, parks, and plazas are protected. You usually don't need a permit if you stay on the sidewalk and don't block people or doorways.",
    "Keep entrances and walkways clear. Blocking them is where legal protest stops.",
    "Pack for heat: water, hat, cooling towel, a folding stool, and an exit plan. With MS, heat symptoms are a reason to leave early, not a failure.",
    "Bring a buddy and agree on a meeting spot. Write an emergency number on your arm in marker in case your phone dies.",
    "Phone: turn off face and fingerprint unlock and use a passcode. Don't post other protesters' faces.",
    "If police stop you: stay calm, keep your hands visible, don't argue or resist. Ask \"Am I free to go?\" If yes, walk away.",
    "If you're detained: say you want to stay silent and want a lawyer. Don't consent to searches. Don't sign anything without a lawyer.",
    "You can photograph things in plain view in public, including police. If you think your rights were violated, write down names, badge numbers, and witnesses later. " + RULES
  ],
  shortcut: "Sidewalk, not doorway. Water, shade, buddy, passcode. \"Am I free to go?\"",
  avoid: ["Don't block doors, roads, or other people.", "Don't touch, push, or argue with officers, even if you think they're wrong.", "Don't stay past your heat limit. Leaving early is fine."],
  sources: [ACLU, ACLUP],
  m: R({ head: ["anxious", "fine"], loc: ["out", "home"], kw: ["protest", "rally", "march", "demonstration", "picket", "rights", "arrested", "free speech", "first amendment"] })
},
{
  id: "rescouch", grp: "resist", title: "From the Couch: Low-Energy Resistance", short: "Ten minutes, no standing required", mins: 3, e: 1,
  voice: "A lot of history was changed by people sitting down and writing letters. Couch counts.",
  callouts: ["Vote by mail.", "One email, one ask.", "Write it down.", "Rest is part of it."],
  steps: [
    "Vote by mail if you qualify. Some states mail everyone a ballot; others require a reason, and disability or age often counts. Vote.gov links to your state's rules.",
    "Trouble voting with a disability? Polling places must be accessible. Ask for help or an accessible machine, and call the Election Protection hotline at 866-687-8683 if you hit a wall.",
    "Send one short email or letter to a representative. One ask, your town, your name. Five minutes.",
    "Fill out one records request or one complaint form from the other guides. One per week is plenty.",
    "Give small: legal aid, a food bank, a mutual aid fund. Five dollars that keeps coming beats fifty that burns you out.",
    "Check before you share. Spreading rumors helps nobody. If you can't find a solid source, don't post it.",
    "Keep a dated notebook of what's happening to you or around you. Records matter later.",
    "Check on one neighbor. People who know each other are harder to push around. Then rest; that's part of the job. " + RULES
  ],
  shortcut: "One email, one ask, signed. Vote by mail if you qualify. Then rest.",
  avoid: ["Don't doomscroll for an hour and call it activism.", "Don't share anything you can't source.", "Don't spend tomorrow's energy today."],
  sources: [VOTE, VOTE2],
  m: R({ head: ["tired", "overwhelmed", "lonely", "fine"], loc: ["home", "bed"], kw: ["low energy", "from home", "disabled", "vote", "voting", "mail ballot", "letter", "email representative", "small things", "couch", "cant leave", "leave the house", "too tired to", "stuck at home", "resist from home"] })
},
{
  id: "reslandlord", grp: "resist", title: "Landlord Won't Fix It: Tenant Pushback", short: "Repair rules, paper trails, and retaliation", mins: 5, e: 2,
  voice: "Renter law differs by state, but the steps rhyme everywhere. Landlords count on tenants not knowing them. Know the steps.",
  callouts: ["Photo it.", "Certified letter.", "Seven days.", "Rent paid on time."],
  steps: [
    "First, look up your state's rules: HUD lists tenant rights by state. Then pay your rent on time. In many states repair rights only work if your rent is current, and withholding rent without following the rules gets people evicted.",
    "Photograph the problem with the date: leaks, mold, wiring, pests, no hot water. The law covers conditions that affect an ordinary tenant's health or safety.",
    "Send a dated repair letter by certified mail, return receipt requested. Be specific. Keep a copy. Certified mail means one letter is enough; otherwise you'll need a second notice.",
    "Wait the time your state allows for repairs. Many states use about 7 to 30 days. Urgent things like sewage, no heat, or a roof leak usually need faster action.",
    "Still not fixed? Depending on your state, options may include ending the lease, repair-and-deduct (strict rules), or asking a local court to order repairs. Check with legal aid before trying any of them.",
    "Call the city or county code or health inspector. Their written findings carry weight, and some remedies require them.",
    "Retaliation is illegal in most states. After a good-faith repair request or code complaint, a landlord generally can't evict you for it, raise your rent, or cut services. How long that protection lasts depends on the state.",
    "Talk to your neighbors. Starting or joining a tenant group is also protected from retaliation, and ten letters land harder than one. Not legal advice; LawHelp.org can connect you with free legal aid. " + RULES
  ],
  shortcut: "Rent paid, photos taken, certified letter sent, your state's deadline on the calendar. Retaliation is illegal.",
  avoid: ["Don't withhold rent. It's the fastest way to lose the argument and the apartment.", "Don't repair-and-deduct without following every rule.", "Don't rely on phone calls. If it isn't in writing, it didn't happen."],
  sources: [RENT, TLHR],
  m: R({ head: ["anxious", "overwhelmed"], loc: ["home"], kw: ["landlord", "renter", "tenant", "rent", "apartment", "lease", "repairs", "wont fix", "mold", "leak", "eviction", "evict", "property manager", "rental"] })
},
{
  id: "resnoise", grp: "resist", title: "Noisy Neighbors: Peace Without a Feud", short: "Talk, log, mediate, and protect your ears", mins: 4, e: 1,
  voice: "Revenge noise turns you into the noisy neighbor. The quiet way is slower, and it actually ends.",
  callouts: ["Friendly first knock.", "Noise log.", "Protect your ears tonight.", "Free mediation."],
  steps: [
    "Tonight: protect yourself first. Earplugs, a white-noise machine or fan, and headphones. With sensory sensitivity, this isn't giving in; it's buying time to think.",
    "Talk first, in daylight, when nobody's annoyed. Be specific and friendly: \"The bass comes through my bedroom wall after 11. Could you turn it down after 10 on weeknights?\" Most people honestly don't know.",
    "Keep a short log: date, time, what kind of noise, how long. A few weeks of notes turns \"he's always loud\" into a pattern.",
    "Renting? Tell your landlord in writing and attach the log. HOA? Check the rules and send it to them.",
    "Try mediation. Most areas have free or low-cost community mediation centers. Search your county name plus \"dispute resolution center,\" or use the NAFCM finder.",
    "Still bad, especially late at night? Call the non-emergency police or sheriff's line. Most cities and states treat unreasonable noise near homes as an offense, often with quiet hours at night.",
    "Barking dogs, roosters, or a business? Your city or county may have its own ordinance. Ask the city secretary or county office what applies.",
    "Stay neighborly while you do it. Wave, say hi, bring cookies once. A neighbor who likes you turns the music down faster. " + RULES
  ],
  shortcut: "Earplugs tonight, a friendly specific ask in daylight, a short log, then free mediation.",
  avoid: ["Don't retaliate with noise. Then there are two noisy neighbors.", "Don't leave angry anonymous notes.", "Don't call 911 for noise. Use the non-emergency line, unless someone's in danger."],
  sources: [DRC],
  m: R({ head: ["anxious", "sleep", "overwhelmed"], loc: ["home", "bed"], kw: ["noise", "noisy", "loud", "neighbor", "neighbors", "loud music", "barking", "bass", "party next door", "cant sleep noise", "noisy neighbor", "hoa", "mediation", "next door", "keeps me up", "upstairs neighbor"] })
}

);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
