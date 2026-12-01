/* Next Move field guides, part 11: Stay safe. grp "safe". Awareness, avoidance, de-escalation, escape, then fight only if you must. Method names live in source links only. */
(() => {
const BOYD = ["Wikipedia: John Boyd and the decision loop (OODA)", "https://en.wikipedia.org/wiki/OODA_loop"];
const BOYD2 = ["Wikipedia: John Boyd, military strategist", "https://en.wikipedia.org/wiki/John_Boyd_(military_strategist)"];
const GOF = ["Wikipedia: The Gift of Fear by Gavin de Becker", "https://en.wikipedia.org/wiki/The_Gift_of_Fear"];
const GDB = ["Gavin de Becker and Associates", "https://gavindebecker.com/"];
const COOP = ["Wikipedia: Jeff Cooper and the awareness color code", "https://en.wikipedia.org/wiki/Jeff_Cooper"];
const SA = ["Wikipedia: Situation awareness", "https://en.wikipedia.org/wiki/Situation_awareness"];
const BLAU = ["Blauer Tactical Systems: fear management and the startle-flinch approach", "https://www.blauertactical.com/"];
const VUN = ["Paul Vunak: Rapid assault tactics (official site)", "https://paulvunak.com/"];
const NEJM = ["New England Journal of Medicine: Sexual assault resistance program cut rape risk by about half (Senn et al., 2015)", "https://www.nejm.org/doi/full/10.1056/NEJMsa1411131"];
const CPI = ["Crisis Prevention Institute: Top 10 de-escalation tips", "https://www.crisisprevention.com/blog/general/de-escalation-tips/"];
const ARMY = ["U.S. Army: Dignity and protection, cane self-defense", "https://www.army.mil/article/201959/dignity_and_protection_cane_self_defense"];
const BJS = ["Bureau of Justice Statistics: Crime against persons with disabilities (PDF)", "https://bjs.ojp.gov/content/pub/pdf/capd0915st.pdf"];
const KIDS = ["NCMEC KidSmartz: abduction prevention for kids K-5", "https://www.kidsmartz.org/"];
const NETS = ["NCMEC NetSmartz: online safety for kids and teens", "https://www.missingkids.org/netsmartz/home"];
const TID = ["NCMEC Take It Down: remove explicit images of minors", "https://takeitdown.ncmec.org/"];
const SEXT = ["FBI: Sextortion", "https://www.fbi.gov/how-we-can-help-you/scams-and-safety/common-scams-and-crimes/sextortion"];
const LIR = ["love is respect: healthy relationships for teens and young adults", "https://www.loveisrespect.org/"];
const DFSA = ["RAINN: Drug-facilitated sexual assault", "https://www.rainn.org/articles/drug-facilitated-sexual-assault"];
const UBER = ["Uber: Rider safety features", "https://www.uber.com/us/en/safety/"];
const GRND = ["Grindr Help Center: Meeting up safely", "https://help.grindr.com/hc/en-us/articles/25490100783379-Meeting-up"];
const EFF = ["EFF: Security tips for online LGBTQ+ dating", "https://www.eff.org/deeplinks/2021/06/security-tips-online-lgbtq-dating"];
const AVP = ["Anti-Violence Project: LGBTQ+ and HIV-affected survivor support", "https://avp.org/"];
const TREV = ["The Trevor Project: 24/7 crisis support for LGBTQ+ young people", "https://www.thetrevorproject.org/get-help/"];
const TLL = ["Trans Lifeline: peer support by and for trans people", "https://translifeline.org/"];
const DOJH = ["U.S. DOJ and FBI: Hate crimes, what you need to know (PDF)", "https://www.justice.gov/d9/2024-03/hatecrimesflyer_-_general.pdf"];
const FBIT = ["FBI: Report a tip or hate crime online", "https://tips.fbi.gov/"];
const AAPI = ["Stop AAPI Hate: report and resources", "https://www.stopaapihate.org/"];
const CAPAA = ["Washington Commission on Asian Pacific American Affairs: Bystander resources (the 5 D's)", "https://capaa.wa.gov/resources/report-hatediscrimination/bystander-resources"];
const HOT = ["National Domestic Violence Hotline: 800-799-7233, text START to 88788", "https://www.thehotline.org/plan-for-safety/"];
const TXSP = ["The Hotline: Plan for safety", "https://www.thehotline.org/plan-for-safety/"];
const TECH = ["NNEDV Safety Net: Technology safety", "https://techsafety.org/"];
const NCOA = ["NCOA: Get the facts on elder abuse", "https://www.ncoa.org/article/get-the-facts-on-elder-abuse"];
const ELDC = ["Eldercare Locator: 800-677-1116", "https://eldercare.acl.gov/"];
const FTC = ["FTC: Consumer alerts on current scams", "https://consumer.ftc.gov/consumer-alerts"];
const VCON = ["VictimConnect Resource Center: 855-484-2846", "https://victimconnect.org/"];
const VAPT = ["VA National Center for PTSD: Common reactions after trauma", "https://www.ptsd.va.gov/understand/what/after_trauma.asp"];
const NIMH = ["NIMH: Coping with traumatic events", "https://www.nimh.nih.gov/health/topics/coping-with-traumatic-events"];
const L988 = ["988 Suicide and Crisis Lifeline", "https://www.988lifeline.org/"];
const OSHA = ["OSHA: Workplace violence", "https://www.osha.gov/workplace-violence"];
const NIOSH = ["CDC NIOSH: Violence and work", "https://www.cdc.gov/niosh/violence/about/index.html"];
const CISA = ["CISA: Active shooter preparedness", "https://www.cisa.gov/topics/physical-security/active-shooter-preparedness"];
const EEOC = ["EEOC: Harassment at work", "https://www.eeoc.gov/harassment"];
const WBI = ["Workplace Bullying Institute", "https://www.workplacebullying.org/"];
const SBH = ["StopBullying.gov: Get help now", "https://www.stopbullying.gov/resources/get-help-now"];
const SBC = ["StopBullying.gov: What is cyberbullying", "https://www.stopbullying.gov/cyberbullying/what-is-it"];
const CBRC = ["Cyberbullying Research Center", "https://cyberbullying.org/what-is-cyberbullying"];
const PACER = ["PACER's National Bullying Prevention Center", "https://www.pacer.org/bullying/"];
const APAB = ["American Psychological Association: Bullying", "https://www.apa.org/topics/bullying"];
const SBLAW = ["StopBullying.gov: Laws, policies, and regulations by state", "https://www.stopbullying.gov/resources/laws"];
const NCYB = ["NCMEC NetSmartz: Cyberbullying", "https://www.missingkids.org/netsmartz/topics/cyberbullying"];
const NCPC = ["National Crime Prevention Council: Home and neighborhood safety", "https://www.ncpc.org/resources/home-neighborhood-safety/"];
const READY = ["Ready.gov: Home safety", "https://www.ready.gov/home-safety"];
const S = (o) => ({ head: ["anxious", "fine", "scattered"], loc: ["out", "home"], who: ["strangers", "alone"], ...o, kw: [...new Set([...(o.kw || []), "safety", "self defense", "self-defense", "self protection", "awareness", "stay safe", "personal safety"])] });
window.GUIDES = window.GUIDES || [];
window.GUIDES.push(
{
  id: "safeloop", grp: "safe", title: "The Decision Loop: Notice, Orient, Decide, Act", short: "How fights and threats really unfold", mins: 4, e: 1,
  voice: "A fighter pilot worked this out in the 1950s. Whoever finishes the loop first usually wins, and nobody gets an award for second place.",
  callouts: ["Notice: something's off.", "Orient: what does it mean?", "Decide: one simple plan.", "Act, then loop again."],
  steps: [
    "Everyone runs the same loop, over and over: notice what's happening, figure out what it means, pick a move, do it. Then notice what changed and go again.",
    "Notice. Head up, phone down in transition spots: parking lots, doorways, gas stations, stairwells. You can't decide about something you never saw.",
    "Orient. This is where people stall. Ask one question: \"Does this fit here?\" A guy pacing at a bus stop fits. A guy pacing next to your car does not.",
    "Decide. Keep it simple, and decide early. \"If he crosses the street toward me, I go back inside.\" A plan made at 5 feet away is a bad plan.",
    "Act. Do it fully. Half-leaving is how you end up in a long conversation you didn't want.",
    "Loop again. Did they follow? Did they back off? Update and pick the next move.",
    "Use it on them. Anyone planning to hurt you is running the same loop. Leaving, changing direction, crossing the street, getting loud, or walking toward other people all force them to start over. Every reset buys you time.",
    "Pre-load your loops. Decide now what you'll do if someone follows you, grabs you, or blocks your car. A decision you already made takes no time when you need it."
  ],
  shortcut: "See it, ask \"does this fit?\", pick one move early, do it all the way. Make them start over.",
  avoid: ["Don't wait for certainty. By the time you're sure, you're late.", "Don't freeze trying to find the perfect move. A good move now beats a perfect one later.", "Don't let politeness slow your loop down."],
  sources: [BOYD, BOYD2],
  m: S({ kw: ["ooda", "ooda loop", "decision loop", "boyd", "observe orient decide act", "reaction time", "decide fast"] })
},
{
  id: "safegut", grp: "safe", title: "Trust Your Gut: The Warning Signs", short: "When someone's charm feels like a sales pitch", mins: 4, e: 1,
  voice: "Your gut isn't being dramatic. It's processing faster than you are, and it's usually right.",
  callouts: ["The hair-raise is information.", "Unasked-for help.", "Too many details.", "Say no once, and mean it."],
  steps: [
    "Fear is a signal, not a character flaw. That sudden \"nope\" usually means your brain spotted something before you could name it. Act on it first, explain it later. Or never.",
    "Fake teamwork. \"We're in the same boat.\" \"Let's get these bags inside.\" A stranger creating a \"we\" that doesn't exist is trying to skip the trust part.",
    "Too much charm. Niceness is a tactic, not a personality trait. Pleasant and safe are not the same thing.",
    "Too many details. Honest people don't over-explain. A long, unprompted story is often there to keep you from asking questions.",
    "The little insult. \"You're probably too stuck-up to talk to me.\" It's a hook. You don't have to prove anything.",
    "Help you didn't ask for. Someone helps, then acts like you owe them. You don't.",
    "The promise. \"I'll leave right after, I promise.\" A promise nobody asked for is a sign they know you have doubts.",
    "Ignoring no. This is the big one. Someone who argues with your \"no\" is testing whether you'll give in. Say it once, clearly, and act on it. Don't negotiate.",
    "Act on it. Leave, go back inside, don't get on the elevator, ask a staff member to walk you out. Feeling a little rude costs you nothing."
  ],
  shortcut: "Gut says no? Leave. Watch for a fake \"we,\" too many details, unasked-for help, and anyone who argues with no.",
  avoid: ["Don't talk yourself out of a bad feeling to be polite.", "Don't explain your no. Explaining invites negotiating.", "Don't get into an elevator, car, or room just to avoid looking paranoid."],
  sources: [GOF, GDB],
  m: S({ kw: ["gift of fear", "de becker", "intuition", "gut feeling", "red flags", "pre-incident indicators", "creepy", "warning signs", "forced teaming"] })
},
{
  id: "safeaware", grp: "safe", title: "Awareness Without Paranoia", short: "Relaxed but awake, not on high alert", mins: 3, e: 1,
  voice: "You don't need to scan the room like you're starring in an action movie. Just don't be asleep.",
  callouts: ["Head up in doorways.", "Know two ways out.", "Spot what doesn't fit.", "Keys in hand, phone away."],
  steps: [
    "There are four levels. Zoned out: phone, earbuds, lost in thought. Relaxed alert: awake, easygoing, noticing. Something's off: you've spotted one thing that doesn't fit. Act now: that thing is coming at you.",
    "Live in relaxed alert when you're out. It isn't fear. It's the way you'd drive: calm, watching the road.",
    "Zoned out is fine at home. It's risky in parking lots, gas stations, ATMs, stairwells, and when you're getting into or out of the car.",
    "Learn what normal looks like. Every place has its own normal. A library is quiet, a bar is loud. Notice who or what doesn't match the place.",
    "Know your exits. When you walk in, find two ways out. It takes three seconds and becomes a habit fast.",
    "Seat yourself well. Sit where you can see the door, if you can.",
    "Do the car routine. Keys in hand before you reach the car. Glance underneath and in the back seat. Get in, lock up, and leave. Check your phone after.",
    "Earbuds: keep one out at night or on quiet walks.",
    "Something's off? Change something now. Cross the street, step into a shop, turn around. You aren't required to find out what happens next."
  ],
  shortcut: "Relaxed alert in public. Two exits. Keys out, phone away in parking lots. When something doesn't fit, change something.",
  avoid: ["Don't live on high alert. It burns you out and makes you jumpy.", "Don't sit in a parked car looking at your phone.", "Don't ignore the one thing that doesn't fit."],
  sources: [COOP, SA, GOF],
  m: S({ head: ["anxious", "fine", "bored"], loc: ["out", "car", "waiting"], kw: ["situational awareness", "color code", "condition yellow", "parking lot safety", "head on a swivel", "baseline", "exits"] })
},
{
  id: "safeapproach", grp: "safe", title: "When a Stranger Approaches", short: "Questions, distraction, and keeping distance", mins: 4, e: 2,
  voice: "Most attacks start with a conversation. Bad people ask for the time, too.",
  callouts: ["Open hands up, palms out.", "Keep 2 arm lengths.", "Short, loud, and clear.", "Move toward people and light."],
  steps: [
    "The test. Before an attack, people often check you first. They ask for the time, a light, directions, or change. They're seeing if you're distracted, polite, and easy to get close to.",
    "Stop the approach early. Turn so you're facing them, take a step back, and raise both hands at chest height, palms out. It looks like \"whoa, hold on,\" but it also puts your hands where they can protect your face.",
    "Keep the gap. Two arm lengths, minimum. If they keep closing in after you stepped back, that's your answer.",
    "Short and loud. \"Stop. Don't come closer.\" Then louder: \"BACK UP.\" Loud does two things. It tells them you're not the easy pick, and it gets other people looking.",
    "Watch for the second person. One talks, one moves around behind you. If someone you didn't see starts circling, leave now.",
    "Watch their hands and their eyes. Hidden hands, looking around to see who's watching, or a sudden blank stare are signs something's about to happen.",
    "Move toward people, light, and staff. Walk into a store, gas station, or anywhere with a clerk. Tell them, \"That man is following me.\"",
    "Car trouble near you? Stay in the car, doors locked, crack the window an inch, and say \"I'll call someone for you.\" Then do it.",
    "If they grab you anyway, see the Grabbed or Carjacked guide and the If You Have to Fight guide."
  ],
  shortcut: "Face them, step back, palms up, \"STOP. Back up.\" Still coming? Leave toward people and light.",
  avoid: ["Don't let a stranger close the gap to keep things polite.", "Don't stop to dig through your purse or wallet for change.", "Don't turn your back while they're still close."],
  sources: [GOF, BLAU, SA],
  m: S({ head: ["anxious", "overwhelmed"], loc: ["out", "car", "waiting"], kw: ["stranger", "approached", "interview", "fence", "distance", "asking for money", "panhandler", "personal space", "someone approaching"] })
},
{
  id: "safetalk", grp: "safe", title: "Talk It Down: De-escalation", short: "Calm an angry person without getting hurt", mins: 4, e: 2,
  voice: "Winning the argument and getting home safe are two different goals. Pick getting home.",
  callouts: ["Stand to the side, not square on.", "Hands open and low.", "Calm face, low voice.", "Leave a way out, for both of you."],
  steps: [
    "Your goal is to leave, not win. Pride is cheap to give up. A hospital bill isn't.",
    "Calm your body first. Breathe in slowly, then breathe out longer. They'll copy your calm, or at least have less to push against.",
    "Stand at an angle, a little to one side, and out of arm's reach. Facing someone square on reads like you want to fight.",
    "Keep your hands visible and open. No pointing and no crossed arms.",
    "Talk low and slow, with few words. The angrier they get, the quieter and shorter you go.",
    "Name the feeling, not the facts. \"You're really frustrated. That makes sense.\" You don't have to agree. You just have to let them know you heard.",
    "Give them a way out. \"Let's both just walk away.\" Let them save face. People who are cornered fight.",
    "Leave a way out for yourself, too. Don't let them get between you and the door.",
    "Know when talking is over. Fists clenched, sudden quiet, a stare at your face or neck, closing the distance, or reaching for something: stop talking and get out. If you can't, see the Your Flinch Is a Tool guide."
  ],
  shortcut: "Step back at an angle, hands open, voice low. \"You're frustrated. Let's both walk away.\" Fists or silence means leave.",
  avoid: ["Don't say \"calm down.\" It has never worked once.", "Don't touch them, point at them, or block their way out.", "Don't argue facts with someone who's in a rage."],
  sources: [CPI, GOF],
  m: S({ head: ["anxious", "overwhelmed", "fine"], loc: ["out", "work", "home", "car"], who: ["strangers", "coworkers", "family"], kw: ["de-escalation", "deescalate", "angry person", "road rage", "argument", "calm someone down", "verbal judo", "confrontation"] })
},
{
  id: "safeflinch", grp: "safe", title: "Your Flinch Is a Tool", short: "Startled or surprised, then what", mins: 3, e: 2,
  voice: "You will flinch. Everyone does. The trick is to build your defense out of the flinch, instead of fighting it.",
  callouts: ["Hands up, elbows in.", "Chin tucked.", "Then step and move.", "Exhale loud."],
  steps: [
    "Startle is hardwired. A sudden move makes your hands come up, your chin drop, and your body curl. You can't train it away, and you shouldn't try.",
    "Make the flinch useful. Hands up by your face, elbows in, forearms like a helmet, chin tucked. That's a flinch, aimed better.",
    "Practice it. Have a friend clap or move suddenly at random times, and let your hands snap up to your face. Ten reps, a few times a week. Low-energy, and it works.",
    "Then move. Right after the cover, either step away at an angle or crash in close. Standing still is the worst choice.",
    "Breathe out loud. Yelling \"NO\" or \"BACK\" on the exhale keeps you breathing, tightens your core, and helps you snap out of a freeze.",
    "Freezing is normal too. If you lock up, do one small thing: breathe out, say one word, move one foot. Small moves break the freeze.",
    "Then go to the If You Have to Fight guide or get out."
  ],
  shortcut: "Startled? Hands to your face, elbows in, chin down, yell, then move. Practice with a friend clapping.",
  avoid: ["Don't drop your hands to look calm when someone's acting erratic.", "Don't stand still and absorb hits.", "Don't beat yourself up for freezing. Practice is how you shorten it."],
  sources: [BLAU, NEJM],
  m: S({ head: ["anxious", "fine"], kw: ["flinch", "startle", "surprise attack", "freeze response", "fight or flight", "spear", "blauer", "cover", "sucker punch"] })
},
{
  id: "safefight", grp: "safe", title: "If You Have to Fight", short: "Simple, ugly, and only long enough to escape", mins: 5, e: 3,
  voice: "This isn't a sport. There are no rounds and no points. The goal is to hurt them just enough to get away, then get away.",
  callouts: ["Palm heel to the nose.", "Elbows up close.", "Knees to the groin and thighs.", "Fingers to the eyes."],
  steps: [
    "Last resort only. You fight when you can't leave, can't talk, and can't hide. If you can run, run.",
    "Commit all the way. Half-hearted resistance makes things worse. Go from nothing to everything, and be loud.",
    "Use simple moves. Under stress, fine motor skills go away. Big, simple motions still work: palm strikes, elbows, knees, stomps.",
    "Palm heel. Open hand, fingers back, drive the base of your palm into the nose or chin. It's safer than a fist and hard to mess up.",
    "Elbows when they're close. Swing them across like you're slamming a car door. They're short, hard, and hard to block.",
    "Knees and stomps. Knee to the groin or the outside of the thigh. Stomp down hard on the top of the foot or the side of the knee.",
    "Eyes. Thumb or fingers to the eyes ends almost any attack. It's ugly, and it's legal when your life is on the line.",
    "Keep going until you see a gap. Strike in bursts of 3 to 5 hits, then check: can I run now? If yes, go.",
    "Then leave. Get to people, light, and a phone. Call 911. See the After It Happens guide.",
    "Real training helps. A study of college women found a 12-hour resistance program cut rape risk by about half. Look for local classes that include talking, boundaries, and physical skills."
  ],
  shortcut: "Can't run? Go all in, loud: palms, elbows, knees, eyes. Short bursts, then check for a gap and get out.",
  avoid: ["Don't throw fancy kicks or movie moves.", "Don't stay and finish the fight. Once you can leave, leave.", "Don't punch with a closed fist to the skull. You'll break your hand."],
  sources: [VUN, BLAU, NEJM],
  m: S({ head: ["anxious", "fine"], kw: ["fight back", "self defense moves", "strike", "palm strike", "elbow", "knee", "eye gouge", "vunak", "head butt", "street fight", "attacked"] })
},
{
  id: "safecane", grp: "safe", title: "Self-Protection With a Cane or Disability", short: "When running isn't the plan", mins: 4, e: 2,
  voice: "Some people see a cane and think easy target. They're going to be disappointed.",
  callouts: ["Plant your feet, back to a wall.", "Hand up, cane low.", "Jab the tip to the middle.", "Hook the leg or ankle."],
  steps: [
    "The bad news first. People with disabilities face violent crime at much higher rates. Predators pick people they think can't fight back.",
    "The good news: you can carry a cane almost anywhere, including planes, courthouses, and schools. Nobody asks why you have it.",
    "Awareness matters even more for you. You can't sprint, so you need to see trouble earlier. Use the Awareness Without Paranoia guide. Sit near staff. Park close.",
    "Get stable first. If you can't run, plant your feet wide with your back to a wall, car, or post. Now nobody can get behind you.",
    "Hold your other hand up as a fence, palm out, with the cane held low and ready. Say \"BACK UP\" loud.",
    "Jab before you swing. Hold the cane with both hands and drive the rubber tip straight into the belly or chest. It's quick, it doesn't throw off your balance, and it pushes them away.",
    "Go low. Swing at the shins or knees, or hook an ankle with the crook and pull hard. Low targets keep you balanced and stop someone from chasing you.",
    "Sitting down, or in a wheelchair? Lay the cane across your lap. Push it up into their chest or arms to keep them back.",
    "Need the cane to stand? Practice one or two moves you can do while still leaning on it. Some people carry a second cane.",
    "Get trained. Adaptive self-defense classes and veterans' cane programs exist, and many are free or low cost. Ask for instructors who work with mobility issues.",
    "Mind the law. A cane is legal to carry, but using it to defend yourself falls under the same use-of-force rules as anything else. Use it to stop the threat, then stop."
  ],
  shortcut: "Back to a wall, feet planted, hand up, \"BACK UP.\" Jab the tip to the belly, then go low at the shins.",
  avoid: ["Don't give up your stable stance to chase someone or swing big.", "Don't wave the cane around before you need it. That can look like you're the one threatening.", "Don't skip awareness. Seeing trouble early is your best advantage."],
  sources: [ARMY, BJS],
  m: S({ head: ["anxious", "pain", "tired", "fine"], kw: ["cane", "disability", "disabled", "wheelchair", "mobility aid", "walker", "cane self defense", "cane fu", "senior self defense", "ms", "chronic illness"] })
},
{
  id: "safekids", grp: "safe", title: "Kids: Safe Adults and Tricky Situations", short: "What to teach kids, without the scary stuff", mins: 5, e: 2,
  voice: "\"Don't talk to strangers\" was well meant, but it backfires. Most harm to kids comes from someone they know, and a stranger might be exactly who saves them.",
  callouts: ["Find a mom with kids or a worker.", "Yell: \"You're not my parent!\"", "Family code word.", "Kids tell, parents listen."],
  steps: [
    "Teach behaviors, not stranger danger. The problem isn't strangers. It's any adult who asks a kid for help, offers a gift or a ride, or says \"don't tell.\"",
    "The rule: grown-ups ask grown-ups for help. An adult asking a kid to find a puppy or carry something is a red flag, every time.",
    "Safe helpers. If they're lost, look for a worker with a name tag or a mom with kids. Practice spotting them at the store.",
    "Check first. Kids always check with their grown-up before going anywhere, taking anything, or getting in any car. Even with someone they know.",
    "Family code word. Anyone picking them up who isn't the usual person has to know the word. No word means no ride.",
    "Loud and fighting is allowed. If grabbed: drop to the ground, kick, scream \"You're NOT my parent!\" and \"HELP!\" A kid quietly crying looks like a tantrum. A kid yelling that looks like a kidnapping.",
    "Body rules. Their body belongs to them. Use the correct names for body parts. Nobody touches where a swimsuit covers, and they can say no to hugs, even from relatives.",
    "Surprises, not secrets. A surprise ends happily and gets told soon. Any adult who says \"this is our secret\" gets reported to a parent. Promise them they'll never be in trouble for telling.",
    "Online: no photos, no addresses, and no moving to a different app with someone they met in a game. Tell a grown-up if anyone asks.",
    "Make it practice, not a lecture. Use \"what if\" games in the car. Short, often, and calm."
  ],
  shortcut: "Grown-ups ask grown-ups for help. Check first. Code word. Yell \"You're not my parent!\" Secrets get told.",
  avoid: ["Don't rely on \"don't talk to strangers.\" Most abuse is by someone the child knows.", "Don't force hugs. It teaches kids that adults can override their no.", "Don't make telling scary. Calm reactions keep kids talking."],
  sources: [KIDS, NETS],
  m: S({ head: ["anxious", "fine"], loc: ["home", "out", "school"], who: ["family"], kw: ["kids", "children", "child safety", "stranger danger", "abduction", "code word", "body safety", "grooming", "parenting", "teach my kid"] })
},
{
  id: "safeteens", grp: "safe", title: "Teens: Online, Parties, and Pressure", short: "Sextortion, location sharing, and getting home", mins: 5, e: 2,
  voice: "Teens are smart. Predators are counting on them being embarrassed, too.",
  callouts: ["Location on, for family only.", "The \"come get me\" text.", "Screenshot, block, report.", "Watch your own drink."],
  steps: [
    "The FBI reports a huge increase in sextortion of teens. Someone, usually pretending to be a cute teen, gets a picture and then demands money or more pictures. It moves fast, sometimes within hours.",
    "If it happens: don't pay, and don't send more. Paying never ends it. Screenshot everything, block them, report the account, and tell a trusted adult. It's not your fault, and you're not in trouble.",
    "Get images removed. NCMEC's Take It Down service helps remove explicit images of anyone who was under 18 when they were taken. You can also report to the FBI.",
    "Parents: if your teen tells you, stay calm. Your first words decide whether they ever tell you anything again. Start with \"I'm so glad you told me.\"",
    "The \"come get me\" deal. Agree on a text, like a single emoji, that means \"pick me up, no questions tonight.\" Honor it, and talk the next day.",
    "Location sharing works for safety when it's agreed to, not used to spy. Family only. Turn off location in photos and social posts.",
    "At parties: get your own drink, watch it being poured, and keep it with you. Feeling way more drunk than you should? Tell a friend and get to an adult now.",
    "Dating: love is respect has advice and a text line for teens. Checking your phone, controlling who you see, and threats when you try to break up are abuse, not passion.",
    "Buddy system. Arrive together, leave together. Nobody gets left behind with people they just met."
  ],
  shortcut: "Sextortion? Don't pay, screenshot, block, tell an adult, use Take It Down. Have a no-questions \"come get me\" text.",
  avoid: ["Don't pay or send more images. It never stops it.", "Don't leave a drink alone, even for a minute.", "Parents: don't take the phone away as punishment. It teaches kids to hide things."],
  sources: [SEXT, TID, NETS, LIR, DFSA],
  m: S({ head: ["anxious", "overwhelmed", "fine"], loc: ["home", "school", "out"], who: ["family", "classmates"], kw: ["teen", "teenager", "sextortion", "nudes", "blackmail", "online safety", "party safety", "drink spiking", "dating abuse", "location sharing"] })
},
{
  id: "safewomen", grp: "safe", title: "Women: Dates, Rides, and Drinks", short: "Practical habits, not a list of things to fear", mins: 5, e: 2,
  voice: "Blame belongs to the attacker. These are habits that tip the odds, not rules you're at fault for breaking.",
  callouts: ["Check the plate and driver.", "Share your trip.", "Meet in public, drive yourself.", "Drink in sight."],
  steps: [
    "Nothing here is a rule you can be blamed for breaking. If something happens, it's on the person who did it. Every time.",
    "Rideshare. Match the license plate, car, and driver photo before you open the door. Ask \"Who are you here for?\" and don't say your name first. Sit in the back seat and share your trip in the app.",
    "First dates. Video chat first. Meet somewhere public and get there on your own. Send a friend their name, photo, and where you're going, and agree on a check-in time.",
    "Drinks. Order your own, watch it being made, and keep it with you. Feeling far drunker than you should, sudden dizziness, or confusion? Tell staff and a friend now, and get to a hospital. Some drugs leave the body within hours, so go soon.",
    "Walking. Keys in hand, phone away, one earbud out. Being followed? Cross the street, go into a store, and see the Being Followed guide.",
    "At home. Don't announce when you're away online. Check who's at the door before you open it. Keep the lights on a timer.",
    "Use the bar. Many bars have staff trained to help someone leave a bad date quietly. Just ask a bartender.",
    "Pressure and \"no.\" Someone who keeps pushing after a clear no is showing you who they are. See the Trust Your Gut guide.",
    "Training works. Resistance programs that mix awareness, verbal skills, and physical moves cut sexual assault risk by about half in one large study. It's worth one weekend.",
    "If something happens, RAINN's hotline is 800-656-4673. You can get a medical exam with or without making a police report."
  ],
  shortcut: "Check the plate and driver. Share your trip. Meet in public, drive yourself. Drink in sight. Gut says leave, leave.",
  avoid: ["Don't get in a rideshare before checking the plate and driver.", "Don't let a date control your ride home.", "Don't blame yourself if something happens. It's never the victim's fault."],
  sources: [UBER, DFSA, NEJM, GOF],
  m: S({ head: ["anxious", "fine"], loc: ["out", "car", "home"], kw: ["women", "woman", "female safety", "dating safety", "first date", "rideshare", "uber", "lyft", "drink spiking", "roofie", "walking alone at night", "rainn"] })
},
{
  id: "safelgbt", grp: "safe", title: "LGBTQIA+ Safety: Apps, Travel, and Hate", short: "Date safely, travel smart, and know who to call", mins: 5, e: 2,
  voice: "You deserve to date, travel, and exist without a security briefing. Until then, here's the briefing.",
  callouts: ["Video chat before meeting.", "Friend gets the details.", "Know the local laws.", "Hotlines saved."],
  steps: [
    "Dating apps are a known target. Fake profiles are used to rob, out, or attack people, especially gay and bi men and trans women. A quick video chat before meeting catches most fakes.",
    "Before you meet, screenshot their profile and send it to a friend with the place and time. Pick a code word: if you text it, or miss your check-in, the friend calls you or calls for help.",
    "Meet in public first, at a queer-friendly spot if one exists. Get there on your own and keep your phone charged.",
    "Red flags: they won't video chat, they push to meet somewhere private right away, they change the location at the last minute, or extra people show up. Any of those, leave. Never go somewhere private with more than one person you just met.",
    "Privacy. Turn off precise location if your app allows it. Don't show your face or workplace in public photos if being outed is a risk. Use a PIN or a disguised app icon if others use your phone.",
    "Travel. Check the local laws and the general climate before you go, for every stop. In hostile places, keep your dating apps off or locked, and give a friend your account info in case something goes wrong.",
    "Bathrooms and ID (trans and nonbinary folks). Know which places nearby have single-stall or all-gender restrooms. Carry ID and any letters or documents that help when your ID doesn't match how you look. Travel with a buddy when you can.",
    "Hate incident? Get to safety first. Then see the Hate Incidents guide for how to document and report.",
    "Support lines: Anti-Violence Project (LGBTQ+ survivors), Trevor Project (young people, 24/7), and Trans Lifeline (peer support by trans people)."
  ],
  shortcut: "Video chat first. Friend gets a screenshot, the place, and a code word. Public meet, your own ride. Know the laws before you travel.",
  avoid: ["Don't meet someone who refuses to video chat.", "Don't go somewhere private with more than one person you just met.", "Don't post where you are in real time while traveling somewhere hostile."],
  sources: [GRND, EFF, AVP, TREV, TLL],
  m: S({ head: ["anxious", "fine", "lonely"], loc: ["out", "home"], kw: ["lgbt", "lgbtq", "lgbtqia", "gay", "lesbian", "bisexual", "trans", "transgender", "nonbinary", "queer", "dating app", "grindr", "hate crime", "pride", "outing"] })
},
{
  id: "safehate", grp: "safe", title: "Hate Incidents: Stay Safe, Document, Report", short: "Targeted for who you are, now what", mins: 5, e: 2,
  voice: "Being targeted for who you are is exhausting and wrong. You get to decide how to respond, and your safety comes first.",
  callouts: ["Move toward people.", "Calm, short, no debate.", "Write down the exact words.", "Report: police, FBI, or community group."],
  steps: [
    "Safety first. If it's safe, leave or move toward other people, staff, or a store. Call 911 if you're in danger.",
    "Don't take the bait. Limit eye contact, keep your body language neutral, and don't argue. If you speak, keep it short and firm: \"Leave me alone.\" You are not there to change their mind.",
    "Ask for help out loud. Point at someone specific: \"You in the blue shirt, please stay with me.\" Naming one person works much better than yelling at a crowd.",
    "Write it down soon. Date, time, place, exact words, and what they looked like: age, height, clothes, tattoos, car, plate. Voice memos work. Do it while it's fresh.",
    "Photos and video only if it's safe. Photograph graffiti or damage before it's cleaned up. Save texts, posts, and emails, including your own replies.",
    "Get witness names and numbers if people stuck around.",
    "Reporting. You can report to local police, and to the FBI by phone at 1-800-CALL-FBI or online. If police aren't safe for you, community groups take reports too, and many keep them confidential.",
    "If you file a police report, ask that it be marked as possibly bias-motivated. Get a copy and the case number.",
    "Language and status. You can ask for an interpreter on 911. In many places, you can report a crime no matter your immigration status. A community legal group can tell you what applies where you live.",
    "Afterward: talk to people you trust. VictimConnect at 855-484-2846 can connect you with local help, including counseling. You may also qualify for crime victim compensation."
  ],
  shortcut: "Move toward people. Don't debate. Ask one specific person for help. Write down the exact words. Report to police, the FBI, or a community group.",
  avoid: ["Don't argue or try to educate someone mid-attack.", "Don't film if it puts you at more risk.", "Don't clean up graffiti or delete messages before you document them."],
  sources: [DOJH, FBIT, AAPI, VCON],
  m: S({ head: ["anxious", "overwhelmed"], loc: ["out", "work", "school", "home"], kw: ["hate crime", "hate incident", "racism", "bias", "harassment", "discrimination", "marginalized", "immigrant", "religious", "antisemitism", "islamophobia", "report hate", "slur"] })
},
{
  id: "safebystand", grp: "safe", title: "Bystander: Help Without Becoming a Target", short: "Someone's being harassed, here's what you can do", mins: 4, e: 2,
  voice: "You don't have to be a hero. You just have to be the first person who doesn't look away.",
  callouts: ["Distract: \"Hey, do you know what time it is?\"", "Get help from staff.", "Record, only if someone is already helping.", "Check in afterward."],
  steps: [
    "There are five ways to help, and only one of them is confronting anyone. Pick whichever one feels safe for you.",
    "Distract. Interrupt the moment, not the person. Ask the target for directions, the time, or pretend you know them: \"Sam! There you are.\" Ignore the harasser.",
    "Delegate. Get someone else: a bus driver, store manager, security, or bartender. Call 911 if it's dangerous. If you can, check with the target first.",
    "Document. Film or take notes only if someone else is already helping. Keep a safe distance, record street signs and landmarks, and always ask the target what they want done with it. Never post it without their permission.",
    "Delay. Even if you couldn't stop it, help afterward. \"Are you okay? Can I walk you somewhere? Want me to sit with you?\"",
    "Direct. Speak up briefly, only if you're physically safe and it seems unlikely to escalate: \"That's not okay. Leave them alone.\" Then turn to the target and stop talking to the harasser.",
    "Stand near them. Just moving closer to the target, between them and the harasser if it's safe, changes the situation.",
    "Your safety counts. If it's violent, call 911 and be a good witness. Getting hurt yourself doesn't help anyone."
  ],
  shortcut: "Distract, get help from staff, record if someone's already helping, check in afterward, or speak up briefly. Pick the safe one.",
  avoid: ["Don't film instead of helping when no one else is stepping in.", "Don't post anyone's video without their consent.", "Don't lecture the harasser. Focus on the person being targeted."],
  sources: [CAPAA, DOJH],
  m: S({ head: ["anxious", "fine"], loc: ["out", "work", "school"], kw: ["bystander", "intervene", "harassment", "help someone", "5 ds", "witness", "upstander", "public transit"] })
},
{
  id: "safedv", grp: "safe", title: "When the Danger Is Someone You Know", short: "Partner or family abuse and safety planning", mins: 5, e: 2,
  voice: "Most danger doesn't come from a stranger in an alley. It comes from someone with a key.",
  callouts: ["The hotline, saved under a fake name.", "Go-bag stashed at a friend's.", "A code word for help.", "Check your phone and car for trackers."],
  steps: [
    "Abuse isn't only hitting. Controlling money, isolating you from friends, tracking your phone, threats, choking, and threats to pets or kids all count. Advocates treat any choking as a serious danger sign.",
    "Talk to an advocate. The National Domestic Violence Hotline: call 800-799-7233 or text START to 88788. It's free, confidential, and 24/7. They help you make a plan, whether you stay or leave.",
    "Leaving is the most dangerous time. Plan it quietly and don't announce it. An advocate can help you time it.",
    "Go-bag: ID, birth certificates, Social Security cards, medicines, cash, spare keys, phone charger, and copies of important papers. Keep it at a trusted friend's place or at work.",
    "Code word. Pick a word or text that means \"call 911\" with a friend, a neighbor, or your kids.",
    "During a fight, stay out of the kitchen, bathroom, and garage, which have hard surfaces and weapons, and avoid rooms with only one exit. Know your way out.",
    "Tech safety. Assume your phone may be monitored. Use a safe device, like a library computer or a friend's phone, to look things up. Check for shared location, unfamiliar apps, and tracking tags in your bag or car.",
    "Protective orders. Courts can order the abuser to stay away. The Hotline (1-800-799-7233) and local shelters can help you through it.",
    "Pets. Many shelters take pets now, or know who will. Ask.",
    "If you're the friend: believe them, don't push them to leave on your timeline, and offer something specific, like \"You can keep a bag here.\""
  ],
  shortcut: "Call 800-799-7233 or text START to 88788. Plan quietly. Go-bag at a friend's. Code word. Check your phone and car for trackers.",
  avoid: ["Don't announce that you're leaving.", "Don't search for help on a device they can check.", "Friends: don't give ultimatums. They isolate people more."],
  sources: [HOT, TXSP, TECH, GOF],
  m: S({ head: ["anxious", "overwhelmed", "scattered"], loc: ["home"], who: ["family", "alone"], kw: ["domestic violence", "abuse", "abusive partner", "safety plan", "leaving", "protective order", "stalking", "stalkerware", "tracker", "airtag", "family violence", "coercive control"] })
},
{
  id: "safeolder", grp: "safe", title: "Older Adults: Scams, Home, and Caregivers", short: "Fraud, abuse, and staying independent safely", mins: 4, e: 1,
  voice: "Older adults are targeted because they're trusting, polite, and have savings. Two of those are virtues. All three are good reasons to slow down.",
  callouts: ["Hang up and call back yourself.", "Peephole before the door.", "Watch for missing money.", "Hotlines on the fridge."],
  steps: [
    "The big three scams. Grandkid in trouble (\"Grandma, I'm in jail, don't tell Mom\"). Fake government agent (the IRS, Social Security, Medicare). Tech support pop-ups. All three rush you and want gift cards, wire transfers, crypto, or cash.",
    "The fix: hang up and call back using a number you already know. A family code word stops the grandkid scam cold. See the Is This a Scam? guide.",
    "Nobody legitimate wants gift cards. Ever.",
    "At the door. Look first. Talk through the door. Real utility workers carry ID and don't mind if you call their company to check. You don't have to let anyone in.",
    "Elder abuse is usually by someone close. Watch for an older adult who seems newly scared, isolated, or confused about money, has unexplained bruises, is missing medications, or has a caregiver who won't let them talk alone.",
    "Money red flags: big withdrawals, new names on accounts, changed wills, or a sudden new \"best friend.\"",
    "Report it. The Eldercare Locator at 800-677-1116 connects you to your local Adult Protective Services. In danger right now? Call 911.",
    "Stay independent and safe. Medical alert button, good lighting, a daily check-in call with someone, and keys with one trusted neighbor."
  ],
  shortcut: "Rushed, secret, or paid in gift cards? Hang up and call back. Family code word. Report abuse: 800-677-1116.",
  avoid: ["Don't confirm personal info to anyone who called you.", "Don't let a stranger rush you into paying.", "Don't brush off sudden money changes in an older relative."],
  sources: [NCOA, ELDC, FTC],
  m: S({ head: ["anxious", "fine"], loc: ["home"], who: ["family", "alone"], kw: ["elderly", "seniors", "older adult", "elder abuse", "grandparent scam", "elder fraud", "caregiver abuse", "adult protective services", "aging parent"] })
},
{
  id: "safedrills", grp: "safe", title: "Practice Drills: Flinch, Startle, and More", short: "Five-minute reps you can do sitting down", mins: 5, e: 1,
  voice: "Under stress you don't rise to the occasion. You fall back on what you've practiced. So practice the easy stuff, a little, often.",
  callouts: ["Flinch: hands snap to your face.", "Fence: palms out, step back.", "Voice: one loud word.", "Exits: name two, every room."],
  steps: [
    "Rules: short sessions, slow first, then normal speed. Stop if anything hurts. Most of these work sitting down, and none of them need gear. Pick two per day, not all of them.",
    "Flinch drill (partner, 2 minutes). Sit or stand relaxed. Your partner claps, waves a hand, or tosses a pillow at you at random times. Let your hands snap up to your face, elbows in, chin down. Breathe out sharply. Ten reps. The goal is a flinch that ends with your hands up, not a flinch that you stop.",
    "Solo startle drill (2 minutes). Set a random-interval timer, or have a playlist with a loud sound hidden in it. When it hits, hands up, breathe out, and say \"BACK.\" Then look left and right. That last part trains you to scan for a second person instead of locking on one.",
    "Fence drill (1 minute). Imagine someone walking up. Step back at an angle, raise both open hands to chest height, and say \"Stop right there.\" Do it in a mirror. Check: are your palms out and elbows bent, not locked?",
    "Voice drill (1 minute, warn the neighbors). One word, from the belly, as loud as you can: \"NO.\" \"BACK.\" \"STOP.\" Most people have never yelled at full volume, and the first time in a real crisis is a bad time to find out you can't.",
    "Freeze-breaker breath (1 minute). Breathe in for 4, hold for 4, out for 6. Five rounds. Then add one small move at the end of each exhale, like opening your hands or shifting one foot. This teaches your body that it can move while it's scared.",
    "Exit game (anytime, zero energy). Every new room: name two ways out, and the closest person who looks like staff. Do it in the waiting room, the restaurant, the pharmacy. It becomes automatic in a couple of weeks.",
    "\"What if\" walk (anytime). Pick one spot on your route, like a parking garage, and ask: if someone came from there, what would I do? Decide one move. That's a decision already made.",
    "Palm and elbow shadow (2 minutes, seated is fine). Slow palm-heel pushes forward, then slow elbow swings across. Five each side. Then five at normal speed into a couch cushion or pillow. No jumping, no kicks needed.",
    "Getting up from the floor (only if it's safe for your body). Practice getting from the ground to standing while keeping one hand up to protect your face. Use a couch for support. If falls are a risk, skip this and practice the seated drills instead.",
    "Log it. Put \"2 drills\" on your list three times a week. Small and boring is the whole point."
  ],
  shortcut: "Two drills a day, 5 minutes: flinch to face, fence, one loud word, 4-4-6 breath, name two exits. Seated is fine.",
  avoid: ["Don't drill at full speed on day one.", "Don't practice ground work if falls are a medical risk for you.", "Don't make it a big workout. Short and often beats long and rare."],
  sources: [BLAU, NEJM, BOYD, SA],
  m: S({ head: ["bored", "fine", "anxious", "cantstart"], loc: ["home"], who: ["alone", "family"], kw: ["drills", "practice", "flinch drill", "startle drill", "training at home", "self defense practice", "freeze", "breathing", "fence drill", "exit game", "rehearse"] })
},
{
  id: "safehome", grp: "safe", title: "Home Safety Habits", short: "Doors, lights, packages, and who gets in", mins: 4, e: 1,
  voice: "Most break-ins are someone checking for an unlocked door. Don't be the house that passes the test.",
  callouts: ["Lock it, even when you're home.", "Lights on a timer.", "Talk through the door.", "Phone by the bed."],
  steps: [
    "Lock up, every time. Most burglars come in through an unlocked door, window, or garage. That includes during the day while you're home.",
    "Make the outside boring to break into. Motion lights by the doors, bushes trimmed below the windows, and no ladder lying in the yard.",
    "Look like someone's home. Lights and a radio on timers when you're away. Have a neighbor grab packages. Don't post trips online until you're back.",
    "The door. You don't have to open it. Talk through it or use a doorbell camera. Workers who are expected will have ID, and you can call the company to check.",
    "Garage. Keep it closed, even while you're in the yard. Don't leave the opener visible in a car parked outside.",
    "Keys. No hidden key under the mat or a fake rock. Give a spare to a trusted neighbor instead.",
    "Night routine. Doors locked, phone charged by the bed, car keys on the nightstand. Pressing the car alarm button is a cheap panic alarm.",
    "If you hear someone inside: don't go looking. Get to a room that locks, call 911, and stay on the line. See the Someone Broke In guide.",
    "Know your neighbors. They notice strange cars and know when you're away. A neighborhood text group works better than any gadget."
  ],
  shortcut: "Lock it, even when home. Lights on timers. Talk through the door. Phone and car keys by the bed.",
  avoid: ["Don't hide a key outside.", "Don't open the door just because someone knocked.", "Don't go investigate a noise yourself. Lock in and call."],
  sources: [NCPC, READY],
  m: S({ head: ["fine", "anxious", "bored"], loc: ["home", "bed"], who: ["alone", "family"], kw: ["home security", "home safety", "burglary", "break in", "lock doors", "doorbell camera", "living alone", "night routine", "package theft"] })
},
{
  id: "safecar", grp: "safe", title: "Car Safety Habits", short: "Parking, stoplights, and getting in and out", mins: 4, e: 1,
  voice: "The car is a locked metal room with an engine. Use it like one.",
  callouts: ["Park in the light.", "Keys out, look in, get in, lock.", "Leave room at stoplights.", "Bumped? Drive to a lit public place."],
  steps: [
    "Doors locked, windows up, while you're driving and while you're parked.",
    "Park smart. Well-lit spots near the door, away from vans, dumpsters, and walls. Back in if you can, so you can drive straight out.",
    "Walking to the car: keys in hand, phone in your pocket. Glance under it and into the back seat. Someone hanging around your car? Walk past it, go back inside, and get an escort.",
    "Get in, lock, and go. Don't sit there scrolling with the engine off. Check your phone once you're moving or somewhere safe.",
    "At stoplights, leave space. If you can't see the rear tires of the car in front of you touching the road, you're too close. That gap is your way out.",
    "Use the center lane when you can, away from the curb and people on foot.",
    "Bumped from behind in a strange spot? Stay in the car, wave them to follow you, and drive to a lit public place like a gas station, police station, or fire station. Call 911 if it feels wrong.",
    "Being followed? Don't drive home. Drive to a police station or a busy store, and call 911. See the Being Followed guide.",
    "Carjacked with a weapon? Give up the car. A car can be replaced and you can't. See the Grabbed or Carjacked guide.",
    "Keep your house key on a separate ring from your car key, and don't leave anything with your home address in the car."
  ],
  shortcut: "Park in the light. Keys out, look in, get in, lock, go. Leave room at stoplights. Followed? Police station, not home.",
  avoid: ["Don't sit in a parked car on your phone.", "Don't get out after a suspicious bump in a dark spot.", "Don't fight over the car. Ever."],
  sources: [NCPC],
  m: S({ head: ["fine", "anxious", "bored"], loc: ["car", "out"], who: ["alone", "strangers"], kw: ["car safety", "carjacking", "parking lot", "parking garage", "driving alone", "road rage", "bump and rob", "followed while driving", "vehicle"] })
},
{
  id: "safework", grp: "safe", title: "Workplace Violence", short: "Warning signs, threats, and what to do", mins: 5, e: 2,
  voice: "Workplace violence almost never comes out of nowhere. Somebody usually noticed something. Be the one who says it out loud.",
  callouts: ["Tell a manager what you saw.", "Save threats in writing.", "Know your two exits.", "Run, hide, or fight."],
  steps: [
    "It covers more than shootings. Threats, intimidation, harassment, shoving, and abuse from customers or patients all count. Healthcare, retail, and anyone who handles cash or works alone at night face higher risk.",
    "Warning signs in a coworker: talking about weapons or past violence with excitement, specific threats (\"You'll all be sorry\"), fixating on a grudge, sudden isolation, angry outbursts, or a big change after a firing, divorce, or discipline.",
    "Report it. Tell your manager, HR, or security about specific things you saw and heard. Write it down with the date, the time, and the exact words. You're not ruining anyone's life. You're giving the people in charge a chance to step in early.",
    "Threats in writing. Save texts, emails, and voicemails. Take screenshots before anything gets deleted.",
    "Angry customer or patient? Use the Talk It Down guide. Keep a desk or counter between you, stay closer to the door than they are, and agree on a code phrase with coworkers that means \"come help\" or \"call security.\"",
    "Working alone or late? Check in with someone at set times. Walk to your car with someone. Keep the back door locked.",
    "Domestic violence follows people to work. If someone's abuser shows up or calls repeatedly, tell security and share a photo if you're comfortable. It protects everyone.",
    "Know your building. Two exits from your usual spot, which doors lock, and the room you'd hide in.",
    "If there's an active attacker, it's run, hide, then fight. See the Active Attacker guide.",
    "Your rights. Employers have a general duty to keep the workplace safe. Harassment based on race, sex, religion, disability, or other protected traits can also be reported to the EEOC."
  ],
  shortcut: "See something specific? Write it down and tell a manager or security. Keep a counter between you and angry people. Two exits. Run, hide, fight.",
  avoid: ["Don't dismiss specific threats as just blowing off steam.", "Don't confront a threatening coworker alone.", "Don't let an angry person get between you and the door."],
  sources: [OSHA, NIOSH, CISA, EEOC, CPI],
  m: S({ head: ["anxious", "overwhelmed", "fine"], loc: ["work"], who: ["coworkers", "strangers"], kw: ["workplace violence", "threat at work", "coworker threat", "angry customer", "hostile coworker", "workplace safety", "active shooter", "osha", "work harassment"] })
},
{
  id: "safebully", grp: "safe", title: "Bullying: Kids, Teens, and Adults", short: "In person, at school, or at work", mins: 5, e: 2,
  voice: "Bullying isn't a rite of passage, and it doesn't build character. It wears people down. Here's how to push back.",
  callouts: ["Calm, short, walk away.", "Stick with friends.", "Write down dates and details.", "Tell an adult or HR, in writing."],
  steps: [
    "What it is. Repeated, deliberate harm by someone with more power: physical, verbal, social (leaving someone out, spreading rumors), or online. A single argument between equals isn't bullying. A pattern is.",
    "Kids and teens, in the moment: look them in the eye, say \"Stop\" or \"Whatever\" in a flat voice, and walk toward adults or friends. Bullies feed on a reaction. A boring target is a bad target.",
    "Stick together. Kids are bullied far less when they're with a friend. Sit together, walk together, and stand next to someone who's being picked on.",
    "Tell an adult, and keep telling. If one adult doesn't help, tell another. Frame it as safety, not tattling: \"This keeps happening, and I need help.\"",
    "Parents: listen calmly, thank them for telling you, and write down what happened, when, and who saw it. Then contact the school in writing and ask what the plan is. Don't contact the other family yourself.",
    "Every state has a bullying law or policy. Most require schools to have a written policy and a way to report. Ask the school for its bullying policy by name, and report in writing.",
    "Watch for signs your kid won't say out loud: lost or damaged things, stomachaches before school, avoiding the bus, falling grades, or suddenly dropping friends or activities.",
    "Kids with disabilities, LGBTQ+ kids, and kids who look or sound different are targeted more. They may also have extra protections under civil rights and disability law. Ask the school.",
    "Adults get bullied too, mostly at work: constant criticism in front of others, being left out of meetings, impossible deadlines, or sabotage. Write it down with dates, keep it factual, and report it to HR in writing. If it's tied to race, sex, religion, disability, or age, it may be illegal harassment.",
    "If anyone talks about hurting themselves, call or text 988 now. Bullying and depression feed each other."
  ],
  shortcut: "Flat voice, walk away, stay with friends. Write down dates. Tell an adult or HR in writing, and keep telling until something happens.",
  avoid: ["Don't tell a kid to just ignore it and wait for it to stop.", "Don't fight back physically unless you're in danger. It often gets the victim punished.", "Parents: don't confront the other family yourself."],
  sources: [SBH, PACER, APAB, SBLAW, WBI, EEOC],
  m: S({ head: ["anxious", "lonely", "overwhelmed"], loc: ["school", "work", "home"], who: ["classmates", "coworkers", "family"], kw: ["bullying", "bullied", "bully", "school bullying", "workplace bullying", "picked on", "teased", "harassed at school", "davids law", "parent of bullied child"] })
},
{
  id: "safecyber", grp: "safe", title: "Cyberbullying and Online Harassment", short: "Screenshot, block, report, and get it removed", mins: 4, e: 1,
  voice: "Online bullies have a big advantage: they can reach you at 2 a.m. You have one too. Everything they type leaves a record.",
  callouts: ["Don't reply.", "Screenshot with the date.", "Block and report.", "Tell someone you trust."],
  steps: [
    "What it looks like: mean messages, rumors, embarrassing photos, fake accounts pretending to be you, group chats that leave someone out on purpose, pile-ons in comments, and threats.",
    "Don't reply. A reply is what they want. Silence is boring.",
    "Screenshot everything first, with the username, date, and time showing. Save links. Do this before you block, because blocking can hide the evidence.",
    "Block and report. Every major app has a report button for harassment, impersonation, and threats. Reporting a fake account that pretends to be you usually gets it taken down fast.",
    "Lock things down. Set accounts to private, limit who can message or tag you, turn off location, and change passwords if anyone might know them.",
    "Tell someone. Kids: a parent, teacher, or counselor. Adults: a friend, and HR if it's coming from coworkers.",
    "Explicit images of a minor? Use NCMEC's Take It Down service and report to the CyberTipline. Sharing them is a crime. Adults whose intimate images were shared can also report them to the platform and the police.",
    "Laws vary by state. Many let schools act on off-campus cyberbullying that disrupts school, and threats or harassment can be a crime anywhere. StopBullying.gov lists your state's law.",
    "Threats of violence, stalking, or encouraging self-harm: call the police. Those cross the line from mean to illegal almost everywhere.",
    "Parents: don't take the phone away for being a victim. That's why kids stop telling. Ask \"Want to show me?\" and work on it together.",
    "Take breaks. Mute, log off, and do something offline. You don't owe anyone your attention at 2 a.m."
  ],
  shortcut: "Don't reply. Screenshot with dates, then block and report. Lock down your privacy settings. Tell someone. Threats go to the police.",
  avoid: ["Don't fire back. It muddies who started it.", "Don't block before you screenshot.", "Parents: don't punish the victim by taking the phone away."],
  sources: [SBC, CBRC, NCYB, TID, SBLAW],
  m: S({ head: ["anxious", "lonely", "overwhelmed"], loc: ["home", "school", "bed"], who: ["classmates", "alone", "family"], kw: ["cyberbullying", "online harassment", "trolls", "mean messages", "fake account", "impersonation", "doxxing", "group chat", "social media bullying", "davids law"] })
},
{
  id: "safeafter", grp: "safe", title: "After It Happens", short: "Attacked, threatened, or assaulted: the next hours and days", mins: 5, e: 2,
  voice: "Getting through it was step one. This part is slower, quieter, and still matters.",
  callouts: ["Call 911 first.", "Few words to police at first.", "Write it down tonight.", "Get support. Shaky is normal."],
  steps: [
    "Get safe, then call 911. Tell them where you are first, then what happened. Ask for medical help if anyone's hurt.",
    "See a doctor even if you feel fine. Adrenaline hides injuries, especially to the head and neck. After a sexual assault, you can get a medical exam whether or not you report it to police. RAINN: 800-656-4673.",
    "If you defended yourself: tell police you were attacked and feared for your safety, point out evidence and witnesses, and say you'll cooperate fully after you talk with a lawyer. Shock scrambles memory, and it's normal to need time.",
    "Self-defense law. In general, US states allow force when you reasonably believe it's needed to protect yourself from someone's unlawful force, and the rules for deadly force are stricter. Details vary a lot by state. General information, not legal advice.",
    "Write it all down within 24 hours. Times, words said, descriptions, injuries, and witness names. Photograph injuries for several days. Bruises show up later.",
    "Save evidence. Keep clothes in a paper bag, and keep texts, call logs, and receipts.",
    "Your body will do weird things. Shaking, crying, laughing, not sleeping, replaying it, jumpiness, numbness. These are normal for days or weeks. For most people, they fade.",
    "Get support. VictimConnect at 855-484-2846 can find local help, including counseling and crime victim compensation, which can pay medical and counseling bills.",
    "Watch for it sticking around. If nightmares, panic, or avoidance last more than a month, see a trauma therapist. It's very treatable. In crisis, call or text 988."
  ],
  shortcut: "Safe, 911, doctor. Few words to police until you've talked to a lawyer. Write it down tonight. Shaky for weeks is normal. VictimConnect: 855-484-2846.",
  avoid: ["Don't skip the doctor because you feel okay.", "Don't give a long statement while you're still in shock.", "Don't tough out symptoms that last more than a month alone."],
  sources: [VCON, VAPT, NIMH, L988, DFSA],
  m: S({ head: ["anxious", "overwhelmed", "scattered", "pain"], loc: ["home", "out"], kw: ["after attack", "assaulted", "victim", "police report", "self defense law", "trauma", "ptsd", "aftermath", "what to do after", "lawyer", "crime victim"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
