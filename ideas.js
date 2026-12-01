/* Idea bank for "I'm stuck". e = energy needed (1 easy, 2 medium, 3 hard). m = minutes. tiny = the smallest possible version. */
window.CATS = {
  fun:      { label: "Fun",       color: "#FF8A5B" },
  work:     { label: "Work",      color: "#6FA8FF" },
  medical:  { label: "Medical",   color: "#FF6B8B" },
  social:   { label: "Social",    color: "#B98CFF" },
  home:     { label: "Home",      color: "#5FD3A6" },
  errands:  { label: "Errands",   color: "#F2C94C" },
  money:    { label: "Money",     color: "#7DD87D" },
  selfcare: { label: "Self-care", color: "#5CC8E0" }
};

window.IDEAS = {
  fun: [
    { t: "Play one round of a game you already own", m: 30, e: 1, tiny: "Just boot it up and look at the menu." },
    { t: "Watch one episode of something you've been meaning to", m: 45, e: 1, tiny: "Watch the first five minutes." },
    { t: "Put on an album start to finish", m: 40, e: 1, tiny: "One song. Loud." },
    { t: "Go outside and look at something alive for ten minutes", m: 10, e: 1, tiny: "Open the door. Stand there. Counts." },
    { t: "Start a small build or project you've been sketching", m: 60, e: 3, tiny: "Write down the first cut or first step only." },
    { t: "Read a chapter of a book", m: 25, e: 1, tiny: "One page." },
    { t: "Learn one thing from a YouTube lecture", m: 20, e: 2, tiny: "Queue it up and hit play." },
    { t: "Cook or bake something just because", m: 60, e: 2, tiny: "Pick the recipe. That's it for now." }
  ],
  work: [
    { t: "Answer the one message you've been avoiding", m: 10, e: 2, tiny: "Open it and type one sentence." },
    { t: "Write a three-item list for tomorrow", m: 5, e: 1, tiny: "One item is still a list." },
    { t: "Clear the inbox down to ten", m: 20, e: 2, tiny: "Archive five obvious ones." },
    { t: "Do 25 minutes on the hardest thing, then stop", m: 25, e: 3, tiny: "Open the file. Read the last thing you wrote." },
    { t: "Tidy your desk or desktop", m: 10, e: 1, tiny: "Close every tab you don't need." },
    { t: "Write down where you left off on a project", m: 10, e: 1, tiny: "One line: 'Next step is ___.'" },
    { t: "Make the phone call you keep postponing", m: 15, e: 3, tiny: "Write what you'll say in two lines." }
  ],
  medical: [
    { t: "Refill the weekly pill organizer", m: 10, e: 1, tiny: "Just tomorrow's slot." },
    { t: "Check which prescriptions need a refill this week", m: 10, e: 1, tiny: "Count what's left in one bottle." },
    { t: "Write down symptoms to bring to your next appointment", m: 10, e: 1, tiny: "One symptom, one date." },
    { t: "Call to schedule an overdue appointment", m: 15, e: 2, tiny: "Find the number and save it to your phone." },
    { t: "Do your prescribed stretches or exercises", m: 15, e: 2, tiny: "One stretch, one side." },
    { t: "Drink a full glass of water", m: 2, e: 1, tiny: "Half a glass. We're not monsters." },
    { t: "Log today's pain and energy level", m: 3, e: 1, tiny: "Two numbers out of ten." },
    { t: "Put next appointment and any prep on the calendar", m: 5, e: 1, tiny: "Just the date." }
  ],
  social: [
    { t: "Text someone you haven't talked to in a while", m: 5, e: 1, tiny: "Send a meme. Meme counts." },
    { t: "Call a friend or family member", m: 20, e: 2, tiny: "Text 'free to talk later?'" },
    { t: "Plan something small for the weekend with someone", m: 10, e: 2, tiny: "Pick the day, not the plan." },
    { t: "Reply to the group chat", m: 5, e: 1, tiny: "React to the last message." },
    { t: "Write a thank-you note", m: 10, e: 1, tiny: "One sentence about why." },
    { t: "Sit with someone in the house and just talk", m: 15, e: 1, tiny: "Go to the room they're in." }
  ],
  home: [
    { t: "Ten-minute reset of one room", m: 10, e: 2, tiny: "Clear one surface." },
    { t: "Run the dishwasher or wash the dishes in the sink", m: 15, e: 2, tiny: "Five dishes." },
    { t: "Start a load of laundry", m: 5, e: 1, tiny: "Carry the basket to the machine." },
    { t: "Take out the trash and recycling", m: 5, e: 1, tiny: "Just the kitchen bag." },
    { t: "Swap the air filter", m: 10, e: 1, tiny: "Check the size printed on the old one." },
    { t: "Fix one small thing that's been bugging you", m: 30, e: 2, tiny: "Find the tool you'd need." },
    { t: "Yard work: one section, not the whole yard", m: 45, e: 3, tiny: "Walk the yard and pick the section." }
  ],
  errands: [
    { t: "Make the grocery list", m: 10, e: 1, tiny: "Check the fridge and write three things." },
    { t: "Order the thing you keep forgetting to buy", m: 5, e: 1, tiny: "Add it to the cart." },
    { t: "Drop off returns or mail", m: 30, e: 2, tiny: "Put it by the door with your keys." },
    { t: "Get gas or charge the car before you need to", m: 15, e: 2, tiny: "Check the gauge." },
    { t: "Batch errands: plan the route for two stops", m: 5, e: 1, tiny: "Name the two stops." }
  ],
  money: [
    { t: "Pay one bill", m: 10, e: 1, tiny: "Log in and look at the amount." },
    { t: "Check the bank balance and last week's spending", m: 10, e: 1, tiny: "Just the balance." },
    { t: "Cancel one subscription you don't use", m: 10, e: 2, tiny: "List the subscriptions." },
    { t: "File one piece of paperwork", m: 10, e: 1, tiny: "Put it in the right pile." },
    { t: "Set up autopay for something you pay manually", m: 15, e: 2, tiny: "Find the setting." }
  ],
  selfcare: [
    { t: "Shower", m: 15, e: 2, tiny: "Wash your face and brush your teeth." },
    { t: "Eat something real", m: 15, e: 1, tiny: "A snack with protein." },
    { t: "Lie down for 20 minutes, phone across the room", m: 20, e: 1, tiny: "Five minutes, eyes closed." },
    { t: "Take a short walk", m: 15, e: 2, tiny: "To the mailbox and back." },
    { t: "Change into clean clothes", m: 5, e: 1, tiny: "Just the shirt." },
    { t: "Brush teeth", m: 3, e: 1, tiny: "Rinse with water or a fluoride rinse." },
    { t: "Take my meds", m: 2, e: 1, tiny: "Open today's pillbox slot." },
    { t: "Fill the weekly pillbox", m: 10, e: 1, tiny: "Just tomorrow's slot." },
    { t: "Refill my water bottle", m: 2, e: 1, tiny: "A glass of water, right now." },
    { t: "Do a five-minute breathing break", m: 5, e: 1, tiny: "Three slow breaths." },
    { t: "Go to bed on time tonight", m: 5, e: 1, tiny: "Set an alarm for when to start winding down." }
  ]
};

/* Words in "what's going on" that point to a category. */
window.KEYWORDS = {
  fun: ["bored", "boring", "fun", "game", "play", "relax", "nothing to do", "entertain", "hobby"],
  work: ["work", "job", "email", "inbox", "deadline", "project", "boss", "meeting", "report", "client"],
  medical: ["pill", "meds", "medicine", "doctor", "appointment", "pain", "hurt", "symptom", "refill", "prescription", "sick", "flare"],
  social: ["lonely", "alone", "friend", "family", "call", "text", "miss", "isolated", "people"],
  home: ["mess", "messy", "clean", "dishes", "laundry", "house", "room", "yard", "fix", "broken", "chores"],
  errands: ["store", "groceries", "shopping", "errand", "pick up", "drop off", "return", "gas"],
  money: ["money", "bill", "bills", "pay", "bank", "budget", "broke", "tax", "debt"],
  selfcare: ["tired", "exhausted", "stressed", "anxious", "overwhelmed", "hungry", "sleep", "fried", "burnt", "burned", "crash"]
};
