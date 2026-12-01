/* Next Move field guides, part 7: social survival, holiday edition, hydration, and neurodivergent-friendly extras.
   grp "social" = Social survival, grp "hol" = Holiday edition. */
(() => {
const SPOT = ["Gilovich et al. (2000): The spotlight effect (PubMed)", "https://pubmed.ncbi.nlm.nih.gov/10707330/"];
const HARSH = ["Savitsky et al. (2001): Others judge us less harshly than we think (PubMed)", "https://pubmed.ncbi.nlm.nih.gov/11474724/"];
const ASK = ["Huang et al. (2017): Question-asking increases liking (PubMed)", "https://pubmed.ncbi.nlm.nih.gov/28447835/"];
const END = ["Mastroianni et al. (2021): Do conversations end when people want them to? (PMC)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7958231/"];
const PROD = ["MacLeod et al. (2010): The production effect, saying words aloud improves memory (APA PsycNet)", "https://psycnet.apa.org/record/2010-08037-009"];
const STIM = ["Cleveland Clinic: Understanding stimming", "https://health.clevelandclinic.org/what-is-stimming"];
const SENS = ["Cleveland Clinic: How to manage sensory overload", "https://health.clevelandclinic.org/sensory-overload"];
const OVER = ["NewYork-Presbyterian: 7 ways to cope with overstimulation", "https://www.nyp.org/healthmatters/7-psychologist-approved-ways-to-cope-with-overstimulation"];
const NASX = ["National Autistic Society: Christmas tips for autistic people and families", "https://www.autism.org.uk/advice-and-guidance/going-out-leisure-and-travel/christmas"];
const NASR = ["National Autistic Society: Order, predictability, and routine", "https://www.autism.org.uk/advice-and-guidance/about-autism/preference-for-order-predictability-or-routine"];
const APAH = ["APA: Holidays don't have to mean excess stress", "https://www.apa.org/topics/stress/holiday-season"];
const APAG = ["APA: Gift-giving stress", "https://www.apa.org/topics/stress/holiday-gift-giving"];
const BURN = ["Raymaker et al. (2020): Defining autistic burnout (PMC)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7313636/"];
const UNO = ["UN Ombudsman: Difficult conversation tips", "https://www.un.org/ombudsman/resources/tips/difficult-conversation"];
const NO = ["Psych Central: 14 ways to say no", "https://psychcentral.com/blog/building-healthy-boundaries-14-different-ways-to-say-no"];
const JAN = ["Job Accommodation Network: Employee guide to requesting accommodations", "https://askjan.org/publications/individuals/employee-guide.cfm"];
const JANL = ["Job Accommodation Network: Sample accommodation request letter", "https://askjan.org/media/accommrequestltr.cfm"];
const ROCK = ["Cleveland Clinic: The grey rock method", "https://health.clevelandclinic.org/grey-rock-method"];
const ROCK2 = ["University of Michigan Psychology: When gray rocking helps, and when it doesn't", "https://prod.lsa.umich.edu/psych/news-events/all-news/faculty-news/-gray-rocking--is-a-way-to-deal-with-difficult-people--here-s-ho.html"];
const DV = ["National Domestic Violence Hotline", "https://www.thehotline.org/"];
const WMS = ["AAFP: Wilderness Medical Society guidelines on hyponatremia (PDF)", "https://www.aafp.org/afp/2021/0215/p252.pdf"];
const REI = ["REI: How to stay hydrated on the trail", "https://www.rei.com/learn/expert-advice/hydrate.html"];
const BIBE = ["NPS Big Bend: Hike smart", "https://www.nps.gov/bibe/planyourvisit/hike-smart.htm"];
const MSB = ["National MS Society: Urinary dysfunction and MS (PDF)", "https://nms2cdn.azureedge.net/cmssite/nationalmssociety/media/msnationalfiles/brochures/brochure-urinary-dysfunction-and-ms.pdf"];
const MSAA = ["MSAA: Bladder dysfunction", "https://mymsaa.org/ms-information/symptoms/bladder-dysfunction/"];
const L988 = ["988 Suicide & Crisis Lifeline", "https://988lifeline.org/"];
const WHO_S = ["strangers", "coworkers", "classmates"], WHO_F = ["family"];
const SOC = (o) => ({ head: ["anxious", "lonely", "fine"], loc: ["out", "work", "school", "waiting"], who: WHO_S, ...o });
const HOL = (o) => ({ head: ["anxious", "overwhelmed", "fine"], loc: ["home", "out", "car"], who: WHO_F, ...o, kw: [...new Set([...(o.kw || []), "holiday", "holidays"])] });

window.GUIDES.push(
/* ---------- Social survival ---------- */
{
  id: "awk", grp: "social", title: "Awkward in Public: A Field Manual", short: "You, out there, with other people", mins: 10, e: 1,
  voice: "Everyone is the star of their own movie. You're an extra in theirs. Extras get to relax.",
  callouts: ["Arrive with a job: a drink, a dish, a task.", "Stand near the snacks. Snacks are a conversation starter.", "Two scripts in your pocket: an opener and an exit.", "Spotlight check: they're busy thinking about themselves."],
  steps: [
    "Know the science. People overestimate how much others notice them, by a lot. In one study, people wearing an embarrassing T-shirt guessed about twice as many people noticed it as really did.",
    "Give yourself a job. Bring a dish, refill the ice, take photos, walk the dog. A job gives your hands and brain somewhere to go.",
    "Pick your spot. Near the food or the door works. Corners are fine. You can always see the exit.",
    "Load one opener: \"How do you know the host?\" It works at every party ever thrown.",
    "Load one exit: \"I'm going to grab a refill. Good talking with you.\" Then actually grab a refill.",
    "Hands problem? Hold a drink. Any drink. Water counts.",
    "Eye contact is optional-ish. Looking at their eyebrows, nose, or mouth reads the same as eye contact from a few feet away.",
    "Set a minimum, not a maximum. \"I'll stay 45 minutes\" is a win. Anything extra is bonus points."
  ],
  shortcut: "Find the dog, the baby, or the person refilling chips. All three are easy company and nobody expects sparkling conversation.",
  avoid: ["Don't rehearse every possible conversation. Two scripts is plenty. The rest you improvise, and that's fine.", "Don't judge your night by how smooth you were. Judge it by whether you showed up."],
  sources: [SPOT, HARSH, ASK],
  m: SOC({ kw: ["awkward", "party", "social", "public", "shy", "social anxiety", "event", "gathering", "mingle"] })
},
{
  id: "smalltalk", grp: "social", title: "Small Talk Cheat Codes", short: "Everyone's chatting and your mind is blank", mins: 10, e: 1,
  voice: "Small talk isn't about the weather. It's two people checking that the other one is friendly. That's the whole test.",
  callouts: ["Ask a question.", "Ask a follow-up about their answer.", "Share one small thing about you.", "Repeat, or exit gracefully."],
  steps: [
    "The loop: ask, follow up, share, repeat. You don't need clever. You need curious.",
    "Follow-up questions are the cheat code. People who ask more follow-ups get liked more, according to Harvard research.",
    "Easy topics: how they know the host, what they're up to this weekend, any trips coming up, what they're into lately.",
    "Follow-up starters: \"How'd you get into that?\" \"What's the best part?\" \"Wait, how does that work?\"",
    "Got a special interest? Use it carefully. Share a short version, then ask, \"Do you want the long version?\" Respect the answer.",
    "Silence happens. Count to three, then ask another question or comment on something nearby: the food, the music, the dog.",
    "Forgot what they said? Say so. \"Sorry, my brain dropped that. Say it again?\" Most people are flattered you want to hear it."
  ],
  shortcut: "\"What's keeping you busy these days?\" works on everyone: retirees, kids, bosses, the cousin you see once a year.",
  avoid: ["Don't open with money, health, politics, or religion with someone you just met.", "Don't monologue. If you've talked for two minutes straight, toss it back with a question."],
  sources: [ASK, SPOT],
  m: SOC({ kw: ["small talk", "conversation", "nothing to say", "chat", "mingle", "party", "networking", "awkward"] })
},
{
  id: "names", grp: "social", title: "Forgot Their Name", short: "They know yours. Uh oh.", mins: 5, e: 1,
  voice: "Everyone forgets names. You're just the one who feels bad about it.",
  callouts: ["Say their name out loud right away.", "Hook it to something: Ray with the red hat.", "Ask a friend, quietly.", "Or just admit it. Nobody minds."],
  steps: [
    "When you first hear a name, say it back out loud: \"Nice to meet you, Ray.\" Saying words aloud helps them stick, per memory research.",
    "Hook it to something you can see. Ray, red hat. Maria, made the dip.",
    "Use it once more before you part: \"Good talking with you, Ray.\"",
    "Already forgot? Introduce them to someone else: \"Have you met my friend Sam?\" They usually say their own name.",
    "Or ask a friend quietly: \"Who's the guy in the red hat?\"",
    "Or just own it: \"I'm so sorry, I've blanked on your name.\" This works fine, and most people are relieved they're not the only one.",
    "Afterward, put it in your phone: name plus one detail."
  ],
  shortcut: "\"Remind me your name?\" said with a smile is socially fine, even the second time. The third time, make it a joke.",
  avoid: ["Don't fake it for months. The longer you wait, the more awkward it gets.", "Don't guess. A wrong name is worse than asking."],
  sources: [PROD],
  m: SOC({ kw: ["name", "names", "forgot", "forget", "remember names", "memory", "introductions"] })
},
{
  id: "exit", grp: "social", title: "Leave a Conversation (or a Party)", short: "Trapped by a talker, or just done", mins: 5, e: 1,
  voice: "Conversations almost never end when anyone wants them to. You're not rude for leaving. You're doing everyone a favor.",
  callouts: ["Wait for a pause, not a perfect moment.", "Say something nice about the chat.", "Name where you're going next.", "Then actually go there."],
  steps: [
    "Know the science. In one large study, conversations ended when both people wanted them to only about 2% of the time. The other person may want out too.",
    "Wait for a breath, not a perfect moment. There's no perfect moment.",
    "Use the sandwich: something kind, the exit, something kind. \"This was fun. I'm going to say hi to my cousin. Enjoy the party.\"",
    "Name a destination: the snacks, the restroom, another person, a phone call. Then actually go there.",
    "Leaving the whole party? Find the host, thank them, and go. The goodbye can be 20 seconds.",
    "Can't find the host? Text a thank-you on the way out. Done.",
    "Need to leave suddenly? \"I'm running out of steam, so I'm heading out. Thanks for having me.\" It's true, and nobody argues with it."
  ],
  shortcut: "Plan your exit time before you arrive and set a quiet phone alarm. When it buzzes, the alarm decided, not you.",
  avoid: ["Don't over-explain. One reason is plenty. Three reasons sounds like a hostage note.", "Don't wait for the other person to end it. They're waiting for you."],
  sources: [END],
  m: SOC({ head: ["anxious", "overwhelmed", "fine"], kw: ["leave", "exit", "trapped", "talker", "end conversation", "go home", "irish goodbye", "party"] })
},
{
  id: "cringe", grp: "social", title: "Recover from a Cringe Moment", short: "You said a weird thing, and now it's 2 a.m.", mins: 10, e: 1,
  voice: "Your brain is replaying it in high definition. Everyone else saw it in low resolution, once, and moved on.",
  callouts: ["Name it: that was awkward.", "Decide: fix it, or let it go.", "If fixing, keep it to one sentence.", "Then close the tab in your head."],
  steps: [
    "Know the science. People expect to be judged far more harshly for blunders than they really are. The audience is kinder than the critic in your head.",
    "Ask one question: did it hurt anyone? If no, it was just awkward. Awkward is survivable.",
    "If yes, fix it with one sentence: \"Hey, that came out wrong earlier. What I meant was...\" Then stop talking.",
    "If no, let it go. A short note on your phone helps: \"Cringe: the toast. Hurt anyone? No. Done.\"",
    "Caught replaying it at 2 a.m.? Try Pocket Socrates on \"Everyone thinks I'm an idiot.\" See how sure you are by the end.",
    "Remember the last time someone else was awkward. Do you still think about it? Exactly."
  ],
  shortcut: "Make it a joke the next time you see them: \"Sorry about my weird toast. I'm a better guest than speaker.\" Everyone laughs, and it's over.",
  avoid: ["Don't send three follow-up texts apologizing. One is plenty, and zero is often fine.", "Don't avoid the person for months. That turns a tiny thing into a big one."],
  sources: [HARSH, SPOT],
  m: SOC({ head: ["anxious", "sleep", "scattered"], loc: ["home", "bed", "car", "out", "work"], kw: ["cringe", "embarrassed", "embarrassing", "awkward", "said something", "replay", "rumination", "regret"] })
},
{
  id: "stim", grp: "social", title: "Fidget, Stim, and Self-Regulate in Public", short: "Need to move, tap, or squeeze", mins: 5, e: 1,
  voice: "Stimming is your nervous system's volume knob. Use it.",
  callouts: ["Pocket fidget: a smooth stone, a ring, a textured keychain.", "Quiet movement: toes, fingers, a pen click (silent kind).", "Chew: gum or a mint.", "Breaks: step out before you need to."],
  steps: [
    "Know what it is. Stimming is repeating a movement or sound because it helps you regulate. Most people do it some, like leg bouncing or pen clicking.",
    "Pocket stims are invisible: a smooth stone, a ring to spin, a textured keychain, a bit of fabric to rub.",
    "Low-key body stims: press your toes into your shoes, press your fingertips together, squeeze your hands under the table.",
    "Chewing gum or a mint helps many people focus and settle.",
    "Bigger stims, like rocking, pacing, or humming? Take a quick break somewhere private: the restroom, the porch, your car.",
    "With people you trust, you don't have to hide it. \"I fidget, it helps me listen\" is a complete explanation.",
    "Notice what helps. If a stim calms you, that's useful information, not something to fix."
  ],
  shortcut: "Keep a \"pocket kit\" in your jacket: fidget, gum, earplugs, sunglasses. Grab the jacket and you're covered.",
  avoid: ["Don't force yourself to sit perfectly still for hours. It costs energy you'll need later.", "If a stim is hurting your skin or body, talk to a doctor or occupational therapist about swaps."],
  sources: [STIM, NASX],
  m: SOC({ head: ["anxious", "overwhelmed", "scattered", "bored"], loc: ["out", "work", "school", "waiting", "home"], kw: ["stim", "stimming", "fidget", "restless", "can't sit still", "adhd", "autism", "autistic", "regulate"] })
},
{
  id: "hardfam", grp: "social", title: "Hard Talk with Family", short: "They know your buttons. They installed them.", mins: 20, e: 2,
  voice: "Family can push your buttons because they installed them. You get to rewire a few.",
  callouts: ["Pick the time: not at the big dinner.", "One topic. One ask.", "Use \"I\" sentences.", "Have an exit line ready."],
  steps: [
    "Pick one topic and one ask. Not the full history. \"I'd like you to stop commenting on my weight\" beats a 20-year review.",
    "Pick the time and place. Not at the holiday table, not in front of an audience. A walk or a phone call is easier.",
    "Write your opener on a card or phone: \"I want to talk about something that's been bugging me. Is now OK?\"",
    "Use \"I\" sentences: \"I feel brushed off when plans change last minute. I need a day's notice.\"",
    "Expect defensiveness. It's normal. Say \"I hear you\" and repeat your ask once, calmly.",
    "Know your stopping point. If it gets loud: \"I'm going to take a break. We can pick this up later.\" Then go.",
    "You don't need them to agree that you're right. You need them to know what you need.",
    "Afterward, write down what was agreed, even just for yourself. Memory gets fuzzy, and families rewrite history."
  ],
  shortcut: "Talk side by side instead of face to face: in the car, on a walk, washing dishes. Less eye contact, less heat.",
  avoid: ["Don't bring up five old grudges. Pick one.", "Don't try to win. Family arguments have no winners, only reruns."],
  sources: [UNO, NO, APAH],
  m: SOC({ head: ["anxious", "overwhelmed", "fine"], loc: ["home", "car", "out"], who: WHO_F, kw: ["family", "mom", "dad", "mother", "father", "sister", "brother", "parents", "in-laws", "relatives", "hard conversation", "argument", "fight"] })
},
{
  id: "hardboss", grp: "social", title: "Hard Talk with Your Boss", short: "Need to push back, ask, or explain", mins: 20, e: 2,
  voice: "Your boss isn't a mind reader. Sometimes the hard talk is just giving them the information.",
  callouts: ["Book it: \"Got 15 minutes Thursday?\"", "Bring notes: problem, impact, ask.", "Ask for what you need, plainly.", "Follow up in writing."],
  steps: [
    "Book a time. \"Do you have 15 minutes this week? I'd like to talk about my workload.\" No ambush, and no hallway talk.",
    "Write three lines: the problem, the impact, your ask. \"I have three deadlines Friday. Quality will suffer. Can we move one?\"",
    "Lead with the ask, not the backstory. Bosses are busy. Bottom line first.",
    "Bring a solution or two. \"I could hand off X, or push Y to Monday.\"",
    "Need a change because of a health or neurodivergent condition? That's an accommodation request. You can ask in plain English. You don't need special words or a form.",
    "Accommodation ideas: written instructions, a quieter desk, noise-canceling headphones, flexible hours, meeting agendas in advance.",
    "If they push back, ask: \"What would work for you?\" Then think it over. You don't have to decide on the spot.",
    "Same day, send a short email: \"Thanks for meeting. To confirm, we agreed...\" That's your record."
  ],
  shortcut: "Put the ask in writing first, then say, \"I sent you a note, can we talk about it?\" You get to think on paper, not on the spot.",
  avoid: ["Don't bring it up when you're angry. Cool down a day if you can.", "Don't skip the follow-up email. If it isn't written down, it didn't happen."],
  sources: [JAN, JANL, UNO],
  m: SOC({ head: ["anxious", "overwhelmed", "fine"], loc: ["work", "home"], who: ["coworkers"], kw: ["boss", "manager", "supervisor", "work", "job", "raise", "workload", "accommodation", "ada", "hr", "push back"] })
},
{
  id: "hardperson", grp: "social", title: "Dealing with a Difficult Person", short: "They don't play fair", mins: 15, e: 2,
  voice: "Some people want a reaction more than an answer. Don't sell them one.",
  callouts: ["Short answers.", "Calm voice, neutral face.", "Facts only, no feelings handed over.", "Exit when you can."],
  steps: [
    "Spot the pattern. If someone keeps baiting, twisting, or picking fights, more explaining won't fix it.",
    "Try being a boring gray rock: short, calm, neutral answers. \"OK.\" \"I see.\" \"I'll think about it.\"",
    "Answer only the practical part. \"You're always late and you never care.\" Reply: \"I'll be there at six.\"",
    "Don't hand over ammunition. Skip your plans, worries, and wins around this person.",
    "Have a go-to line: \"I'm not going to discuss that.\" Repeat it as often as needed. Same words each time.",
    "Use text when you can. You get time to think, and you have a record.",
    "Leave when you can: \"I need to go. Talk later.\"",
    "Gray rock is a short-term tool, not a lifestyle. For someone you see often, a boundary or some distance may be the real fix."
  ],
  shortcut: "Before you see them, decide the one thing you need from the visit. Get it, then leave. Everything else is optional.",
  avoid: ["Don't use gray rock with someone who might get violent. Get help and a safety plan instead.", "Don't announce that you're gray rocking. It turns into a new game for them."],
  sources: [ROCK, ROCK2, DV],
  m: SOC({ head: ["anxious", "overwhelmed"], loc: ["home", "work", "out"], who: ["family", "coworkers", "strangers"], kw: ["difficult person", "toxic", "narcissist", "manipulative", "gray rock", "grey rock", "bully", "argument", "drama", "provoke"] })
},

/* ---------- Holiday edition ---------- */
{
  id: "hol1", grp: "hol", title: "Holiday Battle Plan", short: "Before you go: plan it, pack it, set the exit", mins: 20, e: 1,
  voice: "Holidays are a marathon disguised as a party. Pace yourself like it.",
  callouts: ["Know the plan: when, who, food, where to hide.", "Your own ride, or a set ride home.", "A pocket kit: earplugs, fidget, snacks.", "Rest day booked for after."],
  steps: [
    "Get the facts ahead of time: what time, who's coming, what's being served, and when it ends.",
    "Find your quiet spot before you need it: a porch, a spare room, the car, a walk around the block.",
    "Drive yourself, or agree on a leave time with your ride. Your own exit is your best friend.",
    "Pack a pocket kit: earplugs, sunglasses, a fidget, gum, meds, and a snack you can always eat.",
    "Eating plan: bring a dish you know you can eat. On a special diet, this guarantees one safe plate.",
    "Pick a signal with your partner or safe person: a word or a squeeze that means \"I need to go soon.\"",
    "Plan for the whole season, not just one day. Spread visits out if you can, and block a quiet day after each big one.",
    "Decide your minimum: \"I'll do dinner and dessert, then head out.\" Anything more is a bonus."
  ],
  shortcut: "Arrive early, before it gets loud. Settling in with five people is much easier than walking into thirty.",
  avoid: ["Don't schedule two big gatherings back to back.", "Don't skip meals or water all day \"saving room.\" Hungry plus loud is a meltdown recipe."],
  sources: [NASX, APAH],
  m: HOL({ kw: ["holiday", "holidays", "christmas", "thanksgiving", "hanukkah", "new year", "family gathering", "family dinner", "plan", "visit"] })
},
{
  id: "holtable", grp: "hol", title: "The Holiday Table: Nosy Questions & Politics", short: "\"So when are you...?\"", mins: 10, e: 1,
  voice: "Uncle Gary has been workshopping that political take since July. You don't have to attend the premiere.",
  callouts: ["Deflect: short answer plus a question.", "Redirect: food, pets, sports, travel.", "Escape: refill, dishes, kids' table.", "Boundary: \"Not talking about that today.\""],
  steps: [
    "Pre-load answers to the classics. \"When are you getting married?\" \"Not this year. How's your garden?\"",
    "\"Still at that job?\" \"Yep. What have you been up to?\" Short answer, then a question back. Most people love talking about themselves.",
    "Comments on your weight or plate: \"I'm happy with my plate, thanks.\" Same words every time.",
    "Politics: \"I'm taking the day off from politics. Did anyone watch the game?\"",
    "Have three redirect topics ready: food, pets, travel, sports, or the weather on the drive in.",
    "Escape routes: refill drinks, help in the kitchen, play with the kids, take the dog out.",
    "If they push: \"I'm not going to talk about that today.\" Calm, kind, repeat. Then change the subject or leave the room.",
    "Play \"nosy question bingo\" with your safe person. Silent eye contact when someone hits a square. It turns dread into a game."
  ],
  shortcut: "Ask the nosy relative for advice on something low-stakes, like their stuffing recipe. They get to be the expert, and you get 20 minutes off.",
  avoid: ["Don't try to change anyone's mind at dinner. Nobody has ever been convinced over pie.", "Don't drink to cope. It loosens the filter you'll want later."],
  sources: [APAH, NO, NASX],
  m: HOL({ kw: ["nosy", "questions", "politics", "relatives", "uncle", "aunt", "dinner", "table", "thanksgiving", "christmas", "weight comments", "when are you getting married"] })
},
{
  id: "holgift", grp: "hol", title: "Gifts: Open One Without Making a Face", short: "Giving, getting, and the reaction", mins: 10, e: 1,
  voice: "Your face is not a liar. That's a feature. It just needs a script.",
  callouts: ["Find one true thing to say.", "Thank the thought, not the object.", "Ask a question about it.", "Ask to open later, if that's easier."],
  steps: [
    "The reaction is the hard part, not the gift. Plan your words, so your face doesn't have to do the work.",
    "Find one true thing: \"This color is great.\" \"You remembered I like birds.\" \"That's so thoughtful.\"",
    "Thank the thought: \"Thank you for thinking of me.\" Always true, works on every gift.",
    "Ask a question: \"Where did you find this?\" Now they're talking and your face can rest.",
    "Opening in front of everyone is too much? Ask ahead of time to open gifts later or one at a time. It's a reasonable request.",
    "Giving: keep a list on your phone all year. When someone mentions wanting something, add it.",
    "Set a budget before you shop, and stick to it. Gift cards and consumables like food, coffee, or socks are allowed.",
    "Share your own list with family. Removing the surprise removes the stress, for both sides."
  ],
  shortcut: "\"I love that you thought of me\" is the universal gift response. Works on fruitcake, socks, and the mystery candle.",
  avoid: ["Don't fake huge excitement. Calm and kind reads as sincere. Over-the-top reads as sarcasm.", "Don't open gifts while overloaded. Wait for a calmer moment."],
  sources: [NASX, APAG],
  m: HOL({ kw: ["gift", "gifts", "presents", "present", "christmas", "exchange", "secret santa", "white elephant", "budget"] })
},
{
  id: "holoverload", grp: "hol", title: "Too Loud, Too Bright, Too Much", short: "Sensory overload at a gathering", mins: 5, e: 1,
  voice: "Your brain's buffer is full. Close some tabs.",
  callouts: ["Leave the room: porch, bathroom, car.", "Cut input: earplugs, sunglasses, eyes closed.", "Breathe 3-3-3: in, hold, out.", "Go back, or go home. Both count."],
  steps: [
    "Spot the early signs: irritable, foggy, sounds feel sharp, you want to bolt. Act now, not after.",
    "Leave the room for 5 to 10 minutes. Porch, bathroom, car, a walk. You don't need permission.",
    "Cut the input: earplugs in, sunglasses on, eyes closed, lights off if you can.",
    "Breathe 3-3-3: in through your nose for 3, hold for 3, out through your mouth for 3. Repeat a few rounds.",
    "Press or squeeze something: your hands together, a fidget, a cold drink against your wrist.",
    "Eat something and drink some water. Hungry and thirsty make overload worse.",
    "Decide: go back in for a bit, or go home. Leaving early is a valid ending, not a failure.",
    "Tell your safe person one line: \"I'm overloaded, I need 10 minutes outside.\""
  ],
  shortcut: "Take breaks before you need them. Three short breaks during the party beats one long crash after.",
  avoid: ["Don't push through to be polite. The crash after costs more than the early exit.", "Don't make big decisions or have hard talks while overloaded."],
  sources: [SENS, OVER, NASX],
  m: HOL({ head: ["overwhelmed", "anxious", "scattered"], loc: ["out", "home", "work", "waiting"], who: ["family", "strangers", "coworkers"], kw: ["overload", "sensory", "too loud", "loud", "bright", "overstimulated", "overwhelmed", "meltdown", "shutdown", "noise", "crowd"] })
},
{
  id: "holhost", grp: "hol", title: "Staying Over at Family's", short: "Their house, their rules, your nervous system", mins: 15, e: 1,
  voice: "You're a guest, not a hostage. Bring supplies.",
  callouts: ["Sleep kit: eye mask, earplugs, your pillow.", "Your own food and meds, packed.", "Daily alone time, scheduled.", "A reason to step out: walk, errand, drive."],
  steps: [
    "Ask ahead: where you'll sleep, when meals happen, who else is staying.",
    "Pack a sleep kit: eye mask, earplugs, your pillow, a phone charger with a long cord.",
    "Pack your meds plus two extra days, in your carry bag, not the trunk.",
    "Bring a few foods you know you can eat, especially on a special diet. Breakfast is the easiest meal to cover yourself.",
    "Keep one or two routines: same wake time, same morning drink, same walk. Small things keep you steady.",
    "Schedule alone time every day. \"I'm going to go read for an hour\" is a complete sentence.",
    "Give yourself errands: a coffee run, a grocery trip, gas for the car. A built-in break that also helps.",
    "Consider a hotel if you can. Visiting all day and sleeping in your own quiet room is a real option."
  ],
  shortcut: "Offer to do one helpful thing that comes with solitude, like dishes, a store run, or walking the dog. You're a great guest and you get a break.",
  avoid: ["Don't stay longer than your battery. Two good days beats five rough ones.", "Don't skip your meds or sleep schedule because the house is chaotic."],
  sources: [NASX, NASR],
  m: HOL({ loc: ["home", "car"], kw: ["stay over", "staying with", "overnight", "visit", "in-laws", "guest", "travel", "holiday trip", "sleeping over"] })
},
{
  id: "holafter", grp: "hol", title: "Social Hangover: Recover After", short: "The party's over and so are you", mins: 20, e: 1,
  voice: "The bill for socializing comes the next day. Pay it on purpose.",
  callouts: ["Quiet, dim, nobody needs you.", "Easy food, water, meds.", "Something that holds your attention.", "Reconnect when you're ready."],
  steps: [
    "Expect it. Being wiped out after a big event is common, especially for neurodivergent folks. It's recovery, not failure.",
    "First: quiet, dim, and no demands. Phone on do not disturb. Skip the group chat.",
    "Basics next: water, easy food, meds, a shower if it helps.",
    "Do something that fully holds your attention: a favorite show, a hobby, a game, a special interest.",
    "Postpone decisions, chores, and hard replies until tomorrow.",
    "Book the rest day ahead next time. Put it on the calendar like an appointment.",
    "Reconnect when you're ready. A short \"thanks for having me\" text the next day is plenty.",
    "Watch the trend. If the crash lasts weeks, or everyday skills keep slipping, that's beyond a hangover. Talk to your doctor."
  ],
  shortcut: "Prep your recovery before you leave: easy food in the fridge, show queued up, comfy clothes out. Future you walks in and just collapses.",
  avoid: ["Don't schedule another event for the next day.", "Don't spend recovery time replaying every conversation. If one keeps looping, try the Cringe guide or Pocket Socrates."],
  sources: [BURN, NASX],
  m: HOL({ head: ["fine", "lonely", "overwhelmed"], loc: ["home", "bed"], who: ["alone", "family"], kw: ["social hangover", "exhausted", "drained", "recover", "recovery", "after party", "burnout", "wiped out", "tired after"] })
},
{
  id: "holchange", grp: "hol", title: "Plans Changed Last Minute", short: "New time, new place, new people", mins: 10, e: 1,
  voice: "The plan changed. You didn't fail. The calendar did.",
  callouts: ["Pause: don't answer right away.", "Get the new facts.", "Find one thing that stays the same.", "Plan B, already loaded."],
  steps: [
    "Pause before you reply. \"Got it, give me a minute\" buys you time.",
    "Get the new facts: what time, where, who, how long.",
    "Find what stays the same. Same people? Same food? Same end time? Hold onto that.",
    "Decide if the new version still works for you. You're allowed to say, \"That doesn't work for me this time.\"",
    "Use Plan B. Keep a backup activity in your pocket for every plan, like a book, an errand, or a walk. If plans fall through, switch to it.",
    "Add buffer time to holiday plans. Travel runs late, food runs late, everyone runs late.",
    "Tell your people, kindly and once: \"Changes are hard for me. A day's notice really helps.\""
  ],
  shortcut: "When you put a plan on the calendar, add a second entry at the same time: your Plan B. If the first falls through, the second is already waiting.",
  avoid: ["Don't decide while you're still mad. Give it 10 minutes.", "Don't cancel everything because one piece moved."],
  sources: [NASR, NASX],
  m: HOL({ head: ["anxious", "overwhelmed", "scattered"], loc: ["home", "car", "out", "work"], who: ["family", "alone", "coworkers"], kw: ["plans changed", "change of plans", "cancelled", "canceled", "last minute", "routine", "change", "rescheduled", "late"] })
},

/* ---------- Hydration ---------- */
{
  id: "hydrate", grp: "out", title: "Hydration: Before, During, After a Hike", short: "Water and salt, start to finish", mins: 10, e: 1,
  voice: "Thirst is your body's check-engine light. Don't ignore it, and don't panic-chug either.",
  callouts: ["Before: a big glass with breakfast.", "During: sips plus salty snacks.", "After: water and a salty meal.", "Pee check: pale yellow is the goal."],
  steps: [
    "The night before: drink normally. No need to chug.",
    "Before: drink a big glass of water (about 16 ounces) a couple of hours before a hard hike, plus a little more when you start.",
    "During: sip often instead of chugging at stops. About half a liter (16 ounces) an hour is a common baseline for moderate hiking. Heat and hills can double that.",
    "During, part two: eat salty snacks like pretzels, salted nuts, jerky, or crackers. On long or hot hikes, add an electrolyte drink.",
    "Drink when you're thirsty. Wilderness medicine guidelines say thirst is a good guide for most people.",
    "Check your pee: pale yellow is good. Dark yellow means drink more.",
    "After: drink water, then eat a normal meal with some salt. That covers most of your recovery.",
    "Danger sign: headache, nausea, or confusion after drinking lots of plain water and eating little. That could be low sodium, not dehydration. Stop drinking plain water, eat something salty, and get help if it doesn't improve."
  ],
  shortcut: "Set a 20-minute timer on your phone or watch. When it buzzes, take a few sips and eat a bite of something salty. No thinking required.",
  avoid: ["Don't force down water when you're not thirsty, just to hit a number. Overdrinking is dangerous too.", "Don't skip the salty snacks on long, hot hikes. Water alone isn't enough."],
  sources: [WMS, REI, BIBE],
  m: { head: ["fine", "bored"], loc: ["out", "home"], kw: ["water", "hydration", "hydrate", "dehydrated", "electrolytes", "thirsty", "hike", "hiking", "salt", "hyponatremia"] }
},
{
  id: "water2", grp: "life", title: "Drink Water on Bad Brain Days", short: "Forgot to drink again", mins: 5, e: 1,
  voice: "Your brain forgot to tell you you're thirsty. Outsource the job.",
  callouts: ["A bottle you can see, everywhere you sit.", "Tie drinks to habits: meds, meals, bathroom.", "Pee check: pale yellow.", "Taper off in the evening."],
  steps: [
    "Many brains are bad at noticing thirst, hunger, or needing the bathroom. That's normal. Build reminders instead of relying on the feeling.",
    "Put a full bottle where you sit: your chair, the car, your desk, your bedside.",
    "Tie drinks to things you already do: a glass with meds, with each meal, and after each bathroom trip.",
    "Check your pee: pale yellow is the goal. Dark means drink more.",
    "Bladder issues, like with MS? Don't cut back on fluids all day. MS groups warn that it raises infection risk and can make urgency worse.",
    "Instead, time it: sip steadily through the day, ease off about two hours before bed, and ease off before long stretches without a bathroom.",
    "Go easy on caffeine and alcohol. Both can irritate the bladder.",
    "Feeling foggy, cranky, or headachy? Try a glass of water before anything else. It's the cheapest fix there is."
  ],
  shortcut: "Fill tomorrow's bottle tonight and leave it next to your keys or meds. Morning you just has to pick it up.",
  avoid: ["Don't cut fluids to avoid bathroom trips all day. Talk to your doctor about bladder help instead.", "Don't try to catch up by chugging a liter at night."],
  sources: [MSB, MSAA],
  m: { head: ["scattered", "fine", "overwhelmed"], loc: ["home", "work", "car", "school", "bed"], kw: ["water", "drink", "hydration", "hydrate", "thirsty", "dehydrated", "headache", "bladder", "ms", "forgot to drink"] }
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
