/* Bubble Crawl: Stairwell stories. Short choice scenes between floors, in the style of choice-based
   text adventures. One or two sentences, two or three big buttons, always skippable. Nothing here can
   knock you out: the worst outcome is a little gold or 1 health (never below 1). Goblins remember how
   you treat them (standing, -3 to +3), which unlocks or changes some scenes. Off switch lives in the Bag. */
window.NMCrawlEv = function (C) {
  const { st, fmt, esc, $, save, say, snd, hud } = C;
  const G = () => Math.max(3, Math.round(5 * 1.12 ** (st().fl - 1))); // a small handful of gold for this floor
  // ---- outcome helpers: each returns a short line ----
  const gold = (n) => { const r = st(); n = Math.round(n); r.gold = Math.max(0, r.gold + n); return n >= 0 ? `+${fmt(n)} gold.` : `${fmt(n)} gold.`; };
  const heal = (n) => { const r = st(), m = C.maxHp(), h = C.hpNow(); const d = Math.min(m - h, n ?? m); r.hp = h + d; return d > 0 ? `+${d} health.` : "You were already feeling great."; };
  const hurt = (n) => { const r = st(); if (!r.atk) return "No harm done."; const h = C.hpNow(), d = Math.min(n, h - 1); r.hp = h - d; return d > 0 ? `-${d} health.` : "No harm done."; };
  const stand = (d) => { const r = st(); r.gs = Math.max(-3, Math.min(3, (r.gs || 0) + d)); return d > 0 ? "Goblins like you a bit more." : "Goblins like you a bit less."; };
  const BUFF = { dmg: ["Pumped", "+50% damage this floor"], gold: ["Lucky", "+50% gold this floor"], tri: ["Sharp-eyed", "more treasure this floor"], calm: ["Truce", "goblins won't swing this floor"], weak: ["Hawk-eyed", "more weak spots this floor"] };
  const buff = (k) => { const r = st(); r.bf = { k, fl: r.fl }; return `${BUFF[k][0]}: ${BUFF[k][1]}.`; };
  const freeSnack = () => { const r = st(); r.fsn = Math.min(3, (r.fsn || 0) + 1); return "Free snack saved for later. It shows on the Snack button."; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const RID = [
    ["What has keys but can't open locks?", "A piano", ["A janitor", "A map"]],
    ["What gets wetter the more it dries?", "A towel", ["A sponge", "A desert"]],
    ["What has a neck but no head?", "A bottle", ["A snake", "A lamp"]],
    ["What has hands but can't clap?", "A clock", ["A goblin", "A sock"]],
    ["The more you take, the more you leave behind. What are they?", "Footsteps", ["Cookies", "Naps"]],
  ];
  const gsWord = (g) => ["Rude", "Rude", "Wary", "Okay", "Friendly", "Friendly", "Beloved"][(g || 0) + 3];
  // [key, title, need(r), text(r, p), options(r, p) -> [label, () => result, disabled?]]
  const ST = [
    ["cart", "Mossbottom's cart", () => true,
      (r) => `A goblin with a squeaky cart waves you over. "Mystery jar? ${fmt(2 * G())} gold. No refunds, no questions, possibly no jar."`,
      (r) => [
        [`Buy a jar (${fmt(2 * G())} gold)`, () => { gold(-2 * G()); return pick([
          () => `It's soup. Good soup. ${heal()}`,
          () => `${C.giveTri()} Mossbottom looks like he regrets this.`,
          () => `It's full of coins. ${gold(5 * G())}`,
          () => "It's a jar of air. Premium air, he insists. You feel scammed but hydrated.",
        ])(); }, r.gold < 2 * G()],
        ...((r.gs || 0) >= 1 ? [["Ask for a friend discount", () => `He slips you something wrapped in a leaf. "For the road, friend." ${freeSnack()}`]] : []),
        ["Keep walking", () => "\"Your loss,\" he calls. \"Probably.\""],
      ]],
    ["kid", "A lost little goblin", () => true,
      (r) => `A tiny goblin sits crying on the stairs. It lost its mom somewhere on floor ${Math.max(1, r.fl - 1)}.`,
      () => [
        ["Walk it back up", () => `Its mom hugs you. It smells like mushrooms. ${stand(1)}`],
        ["Give it a coin", () => `It stops crying and bites the coin. ${gold(-1)} ${stand(1)}`],
        ["Keep going", () => "It sniffles. You feel a little bad about it."],
      ]],
    ["puddle", "The wishing puddle", () => true,
      () => "A puddle glitters with old coins. A sign says WISHES 1 GOLD. The sign is in crayon.",
      (r) => [
        ["Toss in a coin", () => `${gold(-1)} You wish. Something sparkles. ${buff("gold")}`, r.gold < 1 && "needs 1 gold, you have 0"],
        ["Fish out some coins", () => `${gold(2 * G())} A goblin watching tuts loudly. ${stand(-1)}`],
        ["Take a sip", () => `Tastes like pennies. Weirdly refreshing. ${heal(3)}`],
      ]],
    ["guard", "The sleeping guard", () => true,
      () => "A goblin guard snores on a pile of lunchboxes.",
      () => [
        ["Tiptoe past", () => "You make it. Your knees only click once."],
        ["Swap lunches with it", () => `Its lunch had coins in it. ${gold(2 * G())} ${stand(-1)}`],
        ["Tuck it in", () => `It mumbles "thanks, mom." ${stand(1)}`],
      ]],
    ["fortune", "The marble reader", () => true,
      () => `A goblin in a foil hat stares into a cloudy marble. "${fmt(G())} gold and I'll read your floor."`,
      (r) => [
        [`Pay her (${fmt(G())} gold)`, () => { gold(-G()); return `She squints. "I see..." ${buff(pick(["dmg", "gold", "tri", "weak"]))}`; }, r.gold < G()],
        ["Ask for a free reading", () => (r.gs || 0) >= 2 ? `"For you? Fine." ${buff(pick(["dmg", "tri"]))}` : "She sees you leaving. She's right."],
        ["Not today", () => "\"I knew you'd say that,\" she says."],
      ]],
    ["riddle", "The talking door", () => true,
      (r, p) => `A door with a face clears its throat. "Answer me this: ${RID[p.ri][0]}"`,
      (r, p) => { const [, ok, no] = RID[p.ri]; const o = [[ok, () => `"Correct. Ugh." It swings open. ${C.giveTri()}`], ...no.map((x) => [x, () => "The door blows a raspberry. No harm done. The stairs were next to it anyway."])];
        return p.ord.map((i) => o[i]); }],
    ["camp", "A campfire", () => true,
      () => "Someone left a campfire going and a stool with a name on it. Not yours. Close enough.",
      () => [
        ["Rest a bit", () => `You sit. Your back thanks you. ${heal()}`],
        ["Cook a snack", () => `Toasted something. Probably a mushroom. ${freeSnack()}`],
        ["Warm your hands and go", () => `Warm hands, strong pokes. ${buff("dmg")}`],
      ]],
    ["sock", "A lonely sock", (r) => r.tr.sock,
      () => "A single sock hangs from a nail, sighing. Your Cursed Sock goes very still.",
      () => [
        ["Introduce them", () => `They were a pair all along. The curse lifts a little and coins fall out of both. ${gold(4 * G())}`],
        ["Let them be", () => "Some things aren't meant to be. Or are. Socks are hard to read."],
      ]],
    ["bard", "The soup-can bard", () => true,
      () => "A goblin with a lute made from a soup can offers to play you a song.",
      (r) => [
        [`Tip him (${fmt(G())} gold)`, () => { gold(-G()); return `A battle ballad. You feel pokier. ${buff("dmg")}`; }, r.gold < G()],
        ["Ask for a sad one", () => `Everyone cries, including two goblins hiding behind you. ${stand(1)}`],
        ["Heckle him", () => `He throws a tomato. Fair. ${hurt(1)} ${stand(-1)}`],
      ]],
    ["map", "The twitching map", (r) => r.tr.map && (r.fl + 1) % 10 !== 0,
      () => "Your Map to Nowhere twitches and points at a crack in the wall.",
      () => [
        ["Squeeze through", () => { const r = st(); r.fl++; r.best = Math.max(r.best, r.fl); r.hp = C.maxHp(); return `You pop out a floor deeper. Floor ${r.fl}.`; }],
        ["Ignore it", () => "The map sulks, as much as a map can."],
      ]],
    ["box", "The lost and found", () => true,
      () => "A box labeled LOST & FOUND. Three things are inside. You can take one.",
      () => [
        ["The shiny thing", () => `Coins, glued together. Still spends. ${gold(2 * G())}`],
        ["The squishy thing", () => `A stress ball. You squeeze it. ${heal(3)}`],
        ["The mystery thing", () => Math.random() < 0.5 ? C.giveTri() : "A single googly eye. You keep it anyway."],
      ]],
    ["union", "The goblin union", (r) => Math.abs(r.gs || 0) >= 2,
      (r) => (r.gs || 0) >= 2 ? "A goblin in a tiny tie reads from a clipboard. \"The union has voted. You're alright.\"" : "Goblins with picket signs block the stairs. The signs say UNFAIR TO GOBLINS.",
      (r) => (r.gs || 0) >= 2 ? [
        ["Accept the truce", () => buff("calm")],
        ["Ask for a cut of the dues", () => `They pass the hat. ${gold(2 * G())}`],
      ] : [
        [`Apologize (${fmt(G())} gold)`, () => { gold(-G()); return `They accept, grudgingly. ${stand(1)}`; }, r.gold < G()],
        ["Push through", () => `They boo. Somebody drops coins in the shuffle. ${gold(G())} ${stand(-1)}`],
      ]],
  ];
  // ---- Holiday stories: only while that holiday's visitors are around (they follow the visitors on/off switch).
  // Bramble, a goblin historian, tells the lore of whichever holiday boss is in charge. The four fan holidays
  // also get a two-part adventure: part two shows up on a later floor after you've seen part one.
  const SZ = () => (C.season ? C.season() : null);
  const inS = (k) => SZ()?.k === k;
  const LORE = {
    newyear: ["The Old Year is a cranky grandfather clock who refuses to end. Every January he loses. Every December he tries again.", "He keeps a scrapbook of everything that happened. He cries at the last page every time."],
    valentine: ["The Heartbreaker was a cupid who got dumped by a balloon. Now he breaks hearts out of spite. Plunger Cupid is his apprentice, sadly.", "He writes poems. They're bad. He knows."],
    stpat: ["The Shamrock Baron owns every four-leaf clover in the dungeon. Most are three-leaf clovers with a leaf glued on.", "He's scared of rainbows. Too bright, too judgy, he says."],
    easter: ["The Big Bad Bunny hid an egg in 1993 and forgot where. He has been angry ever since.", "If anyone ever found that egg, he'd cry. Nobody has."],
    july4: ["The Grillmaster has never cooked anything all the way through. He insists that's the style.", "He just wants one person to say the burgers are good."],
    halloween: ["The Gourd Lord grew out of a jack-o'-lantern nobody threw out. He runs Halloween like a small, angry homeowners' association.", "He's terrified of pie season."],
    thanks: ["The Turkey Tyrant escaped the pardon line and declared himself ruler of the dinner table. The Rogue Pies and the Gravy Gremlin are his court.", "All he wants is a pardon. Official. With a certificate."],
    xmas: ["Krampus keeps the naughty list. He laminated it in 1802, before lamination existed. Nobody asks how.", "He knits. The scarves are terrible. He hands them out anyway."],
    pirate: ["Captain Barnacle Bellow sailed the bathtub seas until the drain got him. Now he guards floor 10 and asks everyone if they've seen the ocean.", "He's never actually seen the ocean. Don't tell him it's big."],
    wolf: ["The Moon Howler only fights people who are mean to dogs. Everyone else gets dinner. The goblins pretend to be mean just to get a fight.", "She's a good girl. She'd like to hear it."],
    wiz: ["Professor Grimwald is the substitute at a wizard school that never hired a real teacher. He's been subbing for 400 years. Unpaid.", "He'd like one student, just one, to do the homework."],
    fishc: ["The Tock Traveler isn't really a boss. Their bathtub just keeps parking on floor 10. Fight them and they say \"Fair enough\" and fight back with custard.", "They remember everyone they've ever met. All of them. It's a lot."],
  };
  const HOUSES = ["Brave-ish", "Snackworth", "Napsworth", "Quietly Clever"];
  // [key, title, need(r), text, options, season]
  const HS = [
    ...Object.keys(LORE).map((k) => [`lore_${k}`, `Bramble's holiday history`, () => inS(k),
      () => `An old goblin with ink-stained fingers waves you over. "Bramble, dungeon historian. You'll want to know who's on floor 10 this week." ${LORE[k][0]}`,
      () => [
        ["Listen to the whole thing", () => `Forty minutes. You learn the boss's tells. ${buff("weak")}`],
        ["Ask for the short version", () => `"Fine. Big. Grumpy. Floor 10." She sighs and tips you for listening anyway. ${gold(G())}`],
        ["Ask if the boss has a soft side", () => `"Everyone does." ${LORE[k][1]} ${stand(1)}`],
      ], k]),
    ["hw1", "Bramble's ghost story", () => inS("halloween"),
      () => "Bramble has lit a candle under her chin. \"Before the Gourd Lord, Halloween belonged to Old Mother Murk. She brewed the first fog. Then a pumpkin got elected, and she went to sulk in the bog. For two hundred years.\" The candle flickers. \"She's back.\"",
      () => [
        ["Ask where she is", () => `"Even floors. Twenty, forty. The Gourd Lord keeps the odd ones. They don't speak." ${buff("weak")}`],
        ["Ask what she wants", () => `"Her holiday back. And for someone to try her soup. Mostly the soup." ${stand(1)}`],
        ["Tell Bramble a scarier story", () => `You tell her about the price of eggs. She screams and drops her coin purse. ${gold(G())}`],
      ], "halloween"],
    ["hw2", "Old Mother Murk's cauldron", (r) => inS("halloween") && r.jr?.hw1,
      () => "A cauldron bubbles on the landing. An old witch in a buckled hat stirs it, humming off-key. \"Bramble sent you? Good. Taste this and tell me it beats pumpkin spice.\"",
      () => [
        ["Taste it", () => `It's... great, actually. Tastes like October. She cackles, delighted. ${heal()} ${freeSnack()}`],
        ["Say the Gourd Lord sends regards", () => `She cackles so hard the fog rolls in. "Then I'll see you on floor twenty, dearie." ${buff("dmg")}`],
        ["Help her stir", () => `Something clinks against the spoon. "Keep it. It was stuck in there since 1823." ${C.giveTri()}`],
      ], "halloween"],
    ["hw3", "Thistle's secret", (r) => inS("halloween") && r.jr?.hw1,
      () => "A young goblin in a too-big witch hat is practicing spells on a pumpkin. It sneezes. She jumps. \"I'm Thistle. Bramble's little sister. Please don't tell her I'm Old Mother Murk's apprentice. She thinks I'm at choir.\"",
      () => [
        ["Keep her secret", () => `She pinky-swears you into the coven, honorary. Murk sends a snack. ${freeSnack()} ${stand(1)}`],
        ["Ask her to show you a spell", () => `She turns your weapon orange for a floor. It also hits harder, she says. Mostly orange. ${buff("dmg")}`],
        ["Say Bramble would be proud", () => `"You think?" She goes quiet, then grins. "She does love a good story. Maybe I'll tell her at dinner." ${heal()}`],
      ], "halloween"],
    ["pir1", "A message in a bottle", () => inS("pirate"),
      () => "A bottle bobs in a puddle on the stairs. The note inside says: \"ARR. Seekin' crew. Must say arr. Apply floor 10. Cap'n Barnacle Bellow.\" A parrot lands on your shoulder and stares, waiting.",
      () => [
        ["Say arr", () => `The parrot nods. You're crew now, apparently. ${buff("gold")}`],
        ["Say ARRRRR with feeling", () => `Somewhere below, a goblin says arr back. Then another. It's a whole thing. ${stand(1)}`],
        ["Say \"I'd rather not\"", () => "The parrot says LANDLUBBER and flies off. Fair."],
      ], "pirate"],
    ["pir2", "The plank", (r) => inS("pirate") && r.jr?.pir1,
      () => "Goblins in bandanas have laid a plank over a kiddie pool. \"Walk it,\" says the parrot, \"or sing a shanty.\" The pool is three inches deep.",
      (r) => [
        ["Walk the plank", () => `Splash. It's warm. You don't ask why. ${heal()}`],
        ["Sing a shanty", () => `You make one up about snacks. Captain Bellow's crew learns all four verses. ${freeSnack()}`],
        [`Bury treasure (${fmt(G())} gold)`, () => { gold(-G()); return `The goblins dig it up right away, feel bad, and give you a better one. ${C.giveTri()}`; }, r.gold < G()],
      ], "pirate"],
    ["wolf1", "Pawprints on the stairs", () => inS("wolf"),
      () => "Big silver pawprints lead down the stairs. A puppy with a moon on its ear sits at the bottom. \"Have you been kind to dogs?\" it asks. It is very serious about this.",
      () => [
        ["Yes. Belly rubs on request.", () => `It checks a tiny list. You're on it. ${buff("tri")}`],
        ["Share your snack", () => `It eats half and gives back the other half, slightly damp. ${heal()} ${stand(1)}`],
        ["Throw a stick", () => `It brings back a bigger stick. Then a log. Then a goblin. The goblin's fine. ${gold(G())}`],
      ], "wolf"],
    ["wolf2", "The Moon Howler's dinner", (r) => inS("wolf") && r.jr?.wolf1,
      () => "A huge gray wolf with a crescent moon on her forehead is carving a roast. There's a cake shaped like a wolf. \"I'm the Moon Howler. Kind to dogs? Then sit.\"",
      () => [
        ["Stay for dinner", () => `Roast, gravy, and wolf cake. Best floor in years. ${heal()} ${freeSnack()}`],
        ["Ask about the other bosses", () => `"Most of us just want to be remembered," she says. "The Turkey Tyrant just wants a pardon." ${buff("weak")}`],
        ["Howl together", () => `The whole dungeon howls back. Goblins too. Even Righty, from your bag. ${stand(1)}`],
      ], "wolf"],
    ["wiz1", "An owl with a letter", () => inS("wiz"),
      () => "An owl drops a letter on your head. \"You have been accepted to Grimwald's Academy of Questionable Magic. Tuition: one snack. Classes on floor 10.\" It's sealed with gum.",
      () => [
        ["Enroll", () => `Your wand arrives. It's a chopstick. It works anyway. ${buff("dmg")}`],
        ["Ask about financial aid", () => `The owl hoots and drops a scholarship. ${gold(2 * G())}`],
        ["Mail it back", () => "The owl looks hurt. Owls can do that."],
      ], "wiz"],
    ["wiz2", "The Sorting Sock", (r) => inS("wiz") && r.jr?.wiz1,
      () => "A tall striped sock sits on a stool. \"I'm the Sorting Sock. Righty's cousin. Put me on your hand and I'll sort you.\"",
      () => [
        ["Put it on", () => `"...${pick(HOUSES).toUpperCase()}!" Your new house gives you a scarf and a snack. ${freeSnack()}`],
        ["Ask what house goblins are in", () => `"House Screaming. All of them. Every year." ${stand(1)}`],
        ["Ask to skip the test", () => `"Smart. Quietly Clever it is." ${buff("tri")}`],
      ], "wiz"],
    ["fish1", "A bathtub falls from the sky", () => inS("fishc"),
      () => "A clawfoot bathtub wheezes onto the stairs. Someone in brass goggles climbs out. \"Is it April? Splendid. I'm the Tock Traveler. Got fish sticks? And custard? Together. Trust me.\"",
      () => [
        ["Try it", () => `You dip a fish stick in custard. It's... honestly not bad. ${heal()}`],
        ["Ask where they're from", () => `"Next Tuesday. Long story. Every holiday boss owes me a favor." ${buff("weak")}`],
        ["Back away slowly", () => "\"Fair. Most people do,\" says the Traveler, eating your share."],
      ], "fishc"],
    ["fish2", "The custard incident", (r) => inS("fishc") && r.jr?.fish1,
      () => "The Traveler is back, looking sheepish. \"Small problem. I spilled custard in 1987 and it became a creature. It's on this floor. Friendly. Mostly.\" A yellow blob waves from the corner.",
      () => [
        ["Adopt the blob", () => `It wobbles happily and coughs up some coins. ${gold(3 * G())}`],
        ["Feed it a fish stick", () => `It glows. You feel fast in a wobbly, time-ish way. ${buff("dmg")}`],
        ["Help fix the bathtub", () => `You hand over a bent paperclip. The tub roars to life. "I owe you one," they say, and leave you something from the future. ${C.giveTri()}`],
      ], "fishc"],
  ];
  const SNAME = { newyear: "New Year's", valentine: "Valentine's Day", stpat: "St. Patrick's Day", easter: "Easter", july4: "Fourth of July", halloween: "Halloween", thanks: "Thanksgiving", xmas: "Christmas", pirate: "Talk Like a Pirate Day", wolf: "Wolfenoot", wiz: "Wizard School Day", fishc: "Fish Sticks & Custard Day" };
  // ---- Quests: multi-floor story lines. Each quest stores r[id] = {s: step 0-4, c: floors since last step, end}.
  // Scenes are keyed id+step (sq0..sq4). Step only moves forward when you pick a choice; "Later" or "Not now"
  // leaves it for a later floor. Nothing can fail a quest. Step 3 ends with "Onward" straight into step 4 (the reward).
  const QN = 4, QGAP = 2;
  const qs = (id) => st()[id] || { s: 0, c: 0 };
  const qStep = (id, n, msg) => { const r = st(); r[id] = { ...qs(id), s: n, c: 0 }; return msg; };
  const qEnd = (id, msg) => { const r = st(); r[id] = { ...qs(id), s: 3.5, c: 0 }; return msg + " Tap Onward."; };
  const qDone = (id, k, name, msg) => { const r = st(); r[id] = { ...qs(id), s: 4, c: 0, end: k }; return `${msg} Quest complete: ${name}.`; };
  const QUESTS = [
    { id: "sq", name: "The odd sock", start: (r) => r.best >= 3,
      hint: ["", "Righty is looking for Lefty. Mossbottom might know something.", "Lefty was traded to a rat. Find the rat.", "Lefty is in the laundry pit, a few floors down.", "Done. Righty and Lefty are back together."],
      sc: [
        ["A crying sock", () => "A striped sock sits on the stairs, sniffling. \"I'm Righty. I lost Lefty in the wash, years ago. Will you help me look?\"",
          () => [
            ["Tuck Righty in your bag", () => qStep("sq", 1, `Righty climbs in and sighs happily. Quest started: The odd sock. The Bag keeps track. ${stand(1)}`)],
            ["Not now", () => "\"That's okay. I'll be around. Socks always are.\""],
          ]],
        ["The odd sock: a lead", () => "Mossbottom squints at Righty. \"Striped? Saw its twin last week. Traded it to a rat for a button.\"",
          (r) => [
            [`Buy the button lead (${fmt(G())} gold)`, () => { gold(-G()); return qStep("sq", 2, "He draws you a map on a napkin. The rat lives a floor or two down."); }, r.gold < G()],
            ["Ask nicely", () => qStep("sq", 2, (r.gs || 0) >= 1 ? `"For a friend, free." He points down the stairs. ${stand(1)}` : "He sighs and points down the stairs. \"Rats like the damp.\"")],
            ["Let Righty ask", () => qStep("sq", 2, `Righty does the big eyes. Mossbottom caves and adds a snack for the road. ${freeSnack()}`)],
          ]],
        ["The odd sock: the rat", () => "A rat in a bottle-cap crown guards a pile of buttons. \"The sock? Gave it away. Threw it in the laundry pit. Smelled like feet.\"",
          (r) => [
            [`Pay for directions (${fmt(G())} gold)`, () => { gold(-G()); return qStep("sq", 3, "The rat counts the coins twice and draws you a better map. The pit is close."); }, r.gold < G()],
            ["Trade a button", () => qStep("sq", 3, "You find a button in your pocket. The rat is thrilled. It even wipes its nose first.")],
            ["Stare it down", () => qStep("sq", 3, `It cracks first. "Fine. Laundry pit. Go." ${stand(-1)}`)],
          ]],
        ["The odd sock: the laundry pit", () => "A pit of warm laundry hums below you. Something striped waves from the middle. Righty starts vibrating.",
          () => [
            ["Wade in and grab it", () => qEnd("sq", `You come out smelling like dryer sheets. ${hurt(1)} Lefty is free.`)],
            ["Fish with your weapon", () => qEnd("sq", "Took three tries. Nobody saw. Probably. Lefty is free.")],
            ["Ask the goblins for help", () => qEnd("sq", ((st().gs || 0) >= 2 ? `A goblin bucket line hauls Lefty out in seconds. ${stand(1)}` : "Two goblins help, mostly by pointing. It works anyway.") + " Lefty is free.")],
          ]],
        ["The odd sock: a reunion", () => "Lefty and Righty hold each other and don't let go. \"We want to give you something.\"",
          () => [
            ["Lucky socks: +1 max health forever", () => qDone("sq", "hp", "The odd sock", "They knit you a tiny charm. You feel sturdier. +1 max health, forever.")],
            ["A sock full of coins", () => qDone("sq", "gold", "The odd sock", `They turn out a lifetime of pocket change. ${gold(10 * G())}`)],
            ["Their old treasure", () => qDone("sq", "tri", "The odd sock", C.giveTri())],
          ]],
      ] },
    { id: "sf", name: "Sock feud", start: (r) => qs("sq").s >= 4,
      hint: ["", "Argyle wants a rematch with Lefty. Hear her side first.", "The Great Spin Cycle Rematch is on. Head back to the laundry pit.", "Righty is setting up a family dinner. Keep going down.", "Done. The sock family is talking again. Mostly."],
      sc: [
        ["A sock with a grudge", () => "An argyle sock in a bottle-cap crown blocks the stairs. \"I'm Argyle, Righty's big sister. And Lefty? Lefty stole my title. Queen of the Laundry Pit.\"",
          () => [
            ["Hear her out", () => qStep("sf", 1, "She unrolls a very long scroll of grievances. Quest started: Sock feud. The Bag keeps track.")],
            ["Not now", () => "\"Fine. The pit will wait. The pit always waits.\""],
          ]],
        ["Sock feud: the grudge", () => "Argyle taps the scroll. \"The Great Spin Cycle Race. Lefty cheated. Lint in my heel. I demand a rematch.\" Righty whispers, \"She's been like this since the dryer.\"",
          (r) => [
            ["Agree to referee", () => qStep("sf", 2, "Argyle hands you a tiny whistle made from a pen cap. You are now legally the ref.")],
            ["Ask Lefty's side", () => qStep("sf", 2, "Lefty says Argyle tripped on a dryer sheet. Both versions involve a lot of yelling. Rematch it is.")],
            [`Buy her a snack to calm down (${fmt(G())} gold)`, () => { gold(-G()); return qStep("sf", 2, `She eats it and gets slightly less dramatic. ${stand(1)}`); }, r.gold < G()],
          ]],
        ["Sock feud: the rematch", () => "Back at the laundry pit. Argyle and Lefty line up on the edge of a humming dryer. Goblins are taking bets.",
          () => [
            ["Cheer for Argyle", () => { st().sf.w = "a"; return qStep("sf", 3, `Argyle wins by a thread. Literally, one loose thread. Lefty sulks. ${gold(G())}`); }],
            ["Cheer for Lefty", () => { st().sf.w = "l"; return qStep("sf", 3, `Lefty wins again. Argyle demands a re-rematch. Nobody listens. ${gold(G())}`); }],
            ["Unplug the dryer", () => { st().sf.w = "t"; return qStep("sf", 3, `Everyone stops. "Tie," you announce. The goblins are furious about their bets. ${stand(-1)}`); }],
          ]],
        ["Sock feud: family dinner", () => { const w = st().sf?.w; return `Righty sets an upturned laundry basket for dinner. ${w === "a" ? "Argyle won't stop wearing her medal." : w === "l" ? "Lefty won't stop wearing his medal." : "Nobody has a medal. Nobody is happy about it."} They sit at opposite ends.`; },
          () => [
            ["Make them shake hands", () => qEnd("sf", "It's a long, sweaty handshake. Socks can't really shake. They manage.")],
            ["Tell the story of the lost wash", () => qEnd("sf", "By the end they're both crying. Righty passes around a dryer sheet.")],
            ["Put on a sock puppet show", () => qEnd("sf", "You do both voices. They laugh so hard they forget what the feud was about.")],
          ]],
        ["Sock feud: a truce", () => "Argyle and Lefty agree to share the crown. Every other Tuesday. Righty looks like he might float away. \"Pick something. You earned it.\"",
          () => [
            ["Pit pass: +10% gold forever", () => qDone("sf", "gold", "Sock feud", "Argyle stamps your hand. The laundry pit tips you from now on. +10% gold, forever.")],
            ["Two saved snacks", () => { freeSnack(); freeSnack(); return qDone("sf", "snk", "Sock feud", "Argyle packs you two snacks for the road. They show on the Snack button."); }],
            ["A jewel off the crown", () => qDone("sf", "tri", "Sock feud", C.giveTri())],
          ]],
      ] },
  ];
  // Haunted encounters: the Wing's residents wander onto regular floors. Talk, trade, or fight.
  // Some choices lead to a second scene ({ next, t }). "Fight" puts the monster on the next sheet for a bigger reward.
  const fight = (k, nm) => { C.haunt?.(k); return `${nm} follows you onto the next sheet. Beat it for 4x gold and a treasure.`; };
  const nx = (next, t) => ({ next, t });
  const HA = [
    ["h_moth", "Mothwidow", (r) => true, () => "A moth the size of a dinner plate is chewing your sleeve. She looks up. \"Oh. Is this yours? It's delicious.\"",
      () => [
        ["Ask what she's looking for", () => nx("h_moth2", "\"The softest thing in the dungeon,\" she says. \"I've eaten every sock on floor 3. Disappointing.\"")],
        ["Offer her your old scarf", () => `She eats it in one bite and spins you a little silk pouch. ${buff("gold")}`],
        ["Shoo her off (fight)", () => fight("moth", "Mothwidow")],
      ], null, "moth"],
    ["h_moth2", "Mothwidow", () => false, () => "\"So. Where's the good stuff?\" She rubs her front legs together.",
      () => [
        ["Point her to the goblin laundry pit", () => `She flutters off. Somewhere below, goblins scream about their socks. She leaves a tip. ${C.giveTri()} ${stand(-1)}`],
        ["Say \"my sweater drawer\" (a lie)", () => `She thanks you warmly and flies the wrong way. ${gold(G())}`],
        ["Say the softest thing is a nap", () => `She thinks about it, curls up on your shoulder, and sleeps. You feel oddly rested. ${C.hpNow() < C.maxHp() ? heal(3) : buff("calm")}`],
      ], null, "moth"],
    ["h_doll", "Porcelain Peg", () => true, () => "A cracked doll sits on the stairs. One eye blinks, then the other. \"Play with me? I hid something. You get one guess.\"",
      () => [
        ["Play her game", () => nx("h_doll2", "She claps. It sounds like teacups. \"It's under one of these.\"")],
        ["Wind the key in her back", () => `She hums a lullaby that's only a little off. Your shoulders drop. ${heal()}`],
        ["Back away slowly (fight)", () => fight("doll", "Porcelain Peg")],
      ], null, "doll"],
    ["h_doll2", "Porcelain Peg's game", () => false, () => "A teacup, a music box, and a tiny chair. Peg blinks her left eye at you. Then her right.",
      () => [["The teacup", "cup"], ["The music box", "box"], ["The tiny chair", "chair"]].map(([l, k]) => [l, () => {
        const x = Math.random(); if (x < 0.05) return `"You found it!" A relic, wrapped in doll clothes. ${C.giveRel?.() || C.giveTri()}`;
        if (x < 0.45) return `"Yes!" She giggles. ${C.giveTri()}`;
        if (x < 0.8) return `"Close!" She gives you a consolation prize anyway. ${gold(2 * G())}`;
        return `"Wrong." Her head turns all the way around. Then back. "Again sometime." ${gold(G())}`; }]),
      null, "doll"],
    ["h_wraith", "Candlewraith", () => true, (r) => `A cold candle ghost drifts by, wick black. "Spare a light? I'll pay you back. Ghosts are good for it." It wants ${fmt(G())} gold for matches.`,
      (r) => [
        [`Buy it matches (${fmt(G())} gold)`, () => { gold(-G()); return `It lights up green and very happy. Its glow points out every weak spot. ${buff("weak")}`; }, r.gold < G()],
        ["Sit with it in the dark", () => nx("h_wraith2", "You sit. It's quiet for a long time. Then: \"Do you want to hear about the Butler?\"")],
        ["Blow on it (fight)", () => fight("wraith", "Candlewraith")],
      ], null, "wraith"],
    ["h_wraith2", "Candlewraith's story", () => false, () => "\"He rings that bell for guests who never come. Some nights he sets a table for you. Yes, you.\"",
      () => [
        ["Ask how to beat him", () => `"Wear the Gravewarden things. He hates his old uniform." It slips you some coins it found. ${gold(3 * G())}`],
        ["Ask why he's lonely", () => `"Nobody ever tips." The wraith looks at you meaningfully. You feel a little braver anyway. ${buff("dmg")}`],
        ["Just keep it company", () => `It flickers, warm for a second. "Thanks. Nobody sits." ${heal(3)}`],
      ], null, "wraith"],
    ["h_mirror", "Mirrorgrin", () => true, () => "A mirror hangs where there's no wall. Your reflection waves before you do. It's grinning. You are not.",
      () => [
        ["Wave back", () => nx("h_mirror2", "Your reflection leans out of the glass. \"Want to trade places? Just for one floor.\"")],
        ["Cover it with your coat", () => `Muffled complaining. You leave it there. Goblins nearby seem relieved. ${stand(1)}`],
        ["Tap the glass (fight)", () => fight("mirror", "Mirrorgrin")],
      ], null, "mirror"],
    ["h_mirror2", "Mirrorgrin's offer", () => false, () => "\"I'll do the popping. You rest. I'm better at it anyway.\" It is still grinning.",
      () => [
        ["Trade for one floor", () => `It pops like it's showing off. Things sparkle that didn't before. ${buff("tri")}`],
        ["Say no, politely", () => `It sulks and shoves some coins through the glass. ${gold(2 * G())}`],
        ["Ask its name", () => "It says your name, backwards. You both stand there. That was enough for today."],
      ], null, "mirror"],
    ["h_butler", "The Hollow Butler", () => true, () => "A tall butler with a silver tray steps out of nowhere. A bell rings, very far away. \"Your table is ready.\"",
      (r) => [
        ["Take a seat", () => nx("h_butler2", "He pulls out a chair that wasn't there. A menu appears. It's handwritten, and very old.")],
        [`Tip him (${fmt(3 * G())} gold)`, () => { gold(-3 * G()); return Math.random() < 0.08 ? `He bows so low his hat floats. He presses something into your hand. ${C.giveRel?.() || C.giveTri()}` : `"Most kind." He bows. You feel lucky. ${buff("gold")}`; }, r.gold < 3 * G()],
        ["Decline politely", () => "\"Another time.\" He isn't there anymore. The bell stops."],
      ], null, "butler"],
    ["h_butler2", "Dinner with the Butler", () => false, () => "\"Soup of the day. The chef's mystery cloche. Or simply the bill.\" He waits.",
      () => [
        ["Soup of the day", () => `It's warm and tastes like a good memory. ${heal()} ${freeSnack()}`],
        ["The mystery cloche", () => Math.random() < 0.6 ? `He lifts the lid. ${C.giveTri()}` : `He lifts the lid. A bat flies out and bonks you. ${hurt(1)} ${gold(G())}`],
        ["Just the bill", () => `The bill is blank. "On the house. You actually sat down." ${gold(4 * G())}`],
      ], null, "butler"],
  ];
  const HROOT = HA.filter((s) => !/2$/.test(s[0]));
  const Q = QUESTS.flatMap((q) => q.sc.map((c, i) => [q.id + i, c[0],
    i === 0 ? (r) => qs(q.id).s === 0 && q.start(r) : i === 4 ? () => false : (r) => qs(q.id).s === i && qs(q.id).c >= QGAP,
    c[1], c[2]]));
  const QK = new Set(Q.map((s) => s[0]));
  const isQ = (k) => QK.has(k);
  const ALL = [...ST, ...Q, ...HS, ...HA];
  const isH = (k) => k.startsWith("h_");
  const by = Object.fromEntries(ALL.map((s) => [s[0], s]));
  const seenN = () => ST.filter((s) => st().jr?.[s[0]]).length;
  // Called after a floor is cleared. About 1 in 3 floors, never a boss floor, never two in a row.
  function maybe() {
    const r = st(); QUESTS.forEach((q) => { const x = r[q.id]; if (x && x.s > 0 && x.s < 3.5) x.c = (x.c || 0) + 1; });
    if (r.evFl != null && r.evFl > r.fl + 2) r.evFl = null; // v136: stale marker from an earlier dungeon blocked stories until you climbed back past it
    if (r.sto === false || r.fl % 10 === 0 || r.fl - (r.evFl ?? -9) < 2) return false;
    const qd = Q.find((s) => !s[0].endsWith("0") && s[2](r));
    if (qd && Math.random() < 0.6) return start(qd);
    if (C.hauntOk?.() && Math.random() < 0.15) { const hn = HROOT.filter((s) => !r.jr?.[s[0]]); return start(pick(hn.length && Math.random() < 0.7 ? hn : HROOT)); } // about 1 in 7 floors
    if (Math.random() >= (HS.some((s) => s[2](r) && !r.jr?.[s[0]]) ? 0.5 : 0.35)) return false;
    const hNew = HS.filter((s) => s[2](r) && !r.jr?.[s[0]]);
    if (hNew.length && Math.random() < 0.6) return start(pick(hNew)); // in season: new holiday stories come first
    const ok = [...ST, ...Q.filter((s) => s[0].endsWith("0")), ...HS].filter((s) => s[2](r)), w = ok.map((s) => (s[5] ? (r.jr?.[s[0]] ? 1 : 8) : r.jr?.[s[0]] ? 1 : 3)), tot = w.reduce((a, b) => a + b, 0); let x = Math.random() * tot, s = ok[0];
    for (let i = 0; i < ok.length; i++) if ((x -= w[i]) < 0) { s = ok[i]; break; }
    return start(s);
  }
  function start(s) {
    const r = st(), ord = [0, 1, 2].sort(() => Math.random() - 0.5);
    r.evP = { k: s[0], ri: Math.floor(Math.random() * RID.length), ord }; r.evFl = r.fl; save(); render(); return true;
  }
  // v146 stat choices: one extra option per regular story, a sure thing if your stat is high enough (no dice).
  // Grey with "needs X n" when it isn't, so you can see what training buys. [stat, need, label, () => result]
  const STX = {
    cart: ["gab", 3, "Haggle for the good jar", () => { const g = gold(-G()); return `"Fine, fine. The good shelf." ${g} ${C.giveTri()}`; }],
    kid: ["hop", 2, "Carry it up on your shoulders", () => `It giggles the whole way. Its mom packs you a lunch. ${stand(1)} ${freeSnack()}`],
    puddle: ["sm", 3, "Read the old coins", () => `Most are buttons. Some are real, and old. ${gold(3 * G())}${C.mat ? C.mat("gl", 2) : ""}`],
    guard: ["hu", 3, "Read its dream", () => `It's dreaming about where it hid the good stuff. You check. ${buff("tri")}`],
    fortune: ["hu", 4, "Read the marble yourself", () => `You see it before she does. She hands you a coupon, shaken. ${buff(pick(["dmg", "gold"]))} ${gold(G())}`],
    riddle: ["sm", 3, "Ask it a harder riddle", () => `The door thinks so hard it unhinges itself. ${C.giveTri()}${C.mat ? C.mat("gl", 1) : ""}`],
    camp: ["gr", 3, "Stay the night", () => `Real sleep. On a dungeon floor. Somehow. ${heal()} ${buff("dmg")}`],
    sock: ["gab", 2, "Play matchmaker", () => `You give a short speech. Both socks cry. Coins fall out of both. ${gold(5 * G())}`],
    bard: ["gab", 3, "Sing harmony", () => `You nail the high part. The goblins hiding behind you throw coins. ${buff("gold")} ${stand(1)}`],
    map: ["sm", 3, "Read the map properly", () => { const r = st(); r.fl++; r.best = Math.max(r.best, r.fl); r.hp = C.maxHp(); return `There's a legend on the back. You take the real shortcut, and find a purse on the way. Floor ${r.fl}. ${gold(3 * G())}`; }],
    box: ["hu", 3, "Feel for the best one", () => `Your hand goes straight to it. ${C.giveTri()} ${gold(2 * G())}`],
    union: ["gab", 4, "Negotiate", () => `A long meeting. Minutes are taken. Everyone signs. ${buff("calm")} ${stand(1)} ${gold(2 * G())}`],
    // v147 holiday stories. "lore" covers every Bramble's holiday history.
    lore: ["sm", 3, "Ask for the boss's weak spot", () => `Bramble lowers her voice. "Left side. Always the left side. Don't tell them I said." ${buff("weak")} ${gold(G())}`],
    hw1: ["hu", 3, "Finish the ghost story yourself", () => `You add a twist about a haunted coupon. Bramble shrieks, then claps. ${buff("dmg")} ${stand(1)}`],
    hw2: ["sm", 3, "Name the secret ingredient", () => `"Nutmeg," you say. Murk gasps. "Nobody ever gets the nutmeg." ${C.giveTri()} ${freeSnack()}`],
    hw3: ["hu", 3, "Help her get the spell right", () => `You hum the right note. The pumpkin turns into a slightly better pumpkin. Thistle is overjoyed. ${buff("tri")}${C.mat ? C.mat("em", 1) : ""}`],
    pir1: ["gab", 3, "Negotiate a captain's share", () => `The parrot writes you a contract in crayon. It's binding, apparently. ${gold(4 * G())} ${buff("gold")}`],
    pir2: ["hop", 3, "Backflip off the plank", () => `Perfect landing, mostly dry. The crew loses its mind. ${stand(1)} ${gold(3 * G())}`],
    wolf1: ["gr", 3, "Let it tackle you", () => `It does. Then it lies on you. Then it licks your ear. You are certified kind to dogs. ${heal()} ${buff("tri")} ${stand(1)}`],
    wolf2: ["gab", 3, "Give a toast", () => `"To good girls." The Moon Howler howls so happily the walls hum. ${freeSnack()} ${buff("gold")} ${stand(1)}`],
    wiz1: ["sm", 4, "Test out of first year", () => `You ace the quiz. Grimwald weeps. Finally, a student. ${buff("dmg")}${C.mat ? C.mat("gl", 3) : ""}`],
    wiz2: ["hu", 3, "Sort the sock instead", () => `"...HOUSE RIGHTY," you declare. The sock is speechless, then gives you a prize. ${C.giveTri()} ${stand(1)}`],
    fish1: ["sm", 3, "Ask about next Tuesday", () => `"Bring an umbrella," they say, very seriously. You feel ready for anything. ${buff("weak")} ${gold(2 * G())}`],
    fish2: ["oo", 3, "Give the bathtub a proper kick", () => `It roars to life, and something shiny falls out of the plughole. ${C.giveTri()}${C.mat ? C.mat("gm", 1) : ""}`],
  };
  const stxOf = (k) => STX[k] || (k?.startsWith("lore_") ? STX.lore : null);
  const stxOn = () => !!C.sv && st().stx !== false;
  function stxBtn(k) {
    const x = stxOf(k); if (!x || !stxOn()) return ""; const [s, n, lbl] = x, v = C.sv(s), ok = v >= n, nm = C.SN?.[s] || s;
    return `<button class="btn ghost cr-stx" data-ev="x"${ok ? "" : " disabled"}>${C.ic ? C.ic(s) : ""}${esc(lbl)} <span class="sm muted">(${ok ? `${nm} ${n}+` : `needs ${nm} ${n}, you have ${v}`})</span></button>`;
  }
  // v144 pictures: each story has a storybook scene (img/st-*.webp). Pictures off in the Bag: back to the goblin face.
  const ART = { cart: "sc-merchant", camp: "sc-camp" }, ARTK = new Set(["kid", "puddle", "guard", "fortune", "riddle", "sock", "bard", "map", "box", "union", "hw1", "hw2", "hw3", "pir1", "pir2", "wolf1", "wolf2", "wiz1", "wiz2", "fish1", "fish2"]);
  const evArt = (s) => { const k = ART[s[0]] || (ARTK.has(s[0]) ? "st-" + s[0] : null);
    if (k && st().pic !== false) return `<img class="cr-ev-art" src="img/${k}.webp" alt="" decoding="async">`;
    return s[6] && C.face ? `<span class="cr-ev-face">${C.face(s[6])}</span>` : ""; };
  // v144: the "Strange stairs" door can start a story on purpose.
  function force() { const r = st(), ok = [...ST, ...HS].filter((s) => s[2](r)); if (!ok.length) return false; return start(pick(ok)); }
  function render(res) {
    const r = st(), p = r.evP, box = $("#cr-ev"), grid = $("#bw-grid"); if (!box) return;
    if (!p || !by[p.k]) { if (C.pk?.()) return; box.hidden = true; box.innerHTML = ""; grid.hidden = false; return; }
    if (res == null && isQ(p.k) && p.k.endsWith("3") && qs(p.k.slice(0, 2)).s === 3.5) { p.k = p.k.slice(0, 2) + "4"; delete p.res; save(); }
    if (res == null && p.res != null) res = p.res; // reopened after a choice: show the result again, no second reward
    const s = by[p.k]; grid.hidden = true; box.hidden = false;
    if (res != null) {
      box.innerHTML = `${evArt(s)}<p class="cr-ev-k">${isH(p.k) ? "Haunted encounter" : isQ(p.k) ? "Quest" : s[5] ? esc(SNAME[s[5]] || "Holiday") + " story" : "Stairwell story"}</p><h3>${esc(s[1])}</h3><p class="cr-ev-res">${esc(res)}</p><button class="btn primary" data-ev="go">Onward</button>`;
    } else {
      const opts = s[4](r, p);
      box.innerHTML = `${evArt(s)}<p class="cr-ev-k">${isH(p.k) ? "Haunted encounter" : isQ(p.k) ? "Quest" : s[5] ? esc(SNAME[s[5]] || "Holiday") + " story" : "Stairwell story"}</p><h3>${esc(s[1])}</h3>${p.pre ? `<p class="cr-ev-pre">${esc(p.pre)}</p>` : ""}<p>${esc(s[3](r, p))}</p><div class="cr-ev-o">${opts.map(([l, , dis], i) => `<button class="btn ghost" data-ev="${i}"${dis ? " disabled" : ""}>${esc(l)}${typeof dis === "string" ? ` <span class="sm muted">(${esc(dis)})</span>` : ""}</button>`).join("")}${stxBtn(p.k)}</div>${isQ(p.k) && /[04]$/.test(p.k) ? "" : `<button class="btn ghost sm cr-ev-skip" data-ev="skip">${isQ(p.k) ? "Later" : "Skip"}</button>`}`;
    }
    box.querySelectorAll("[data-ev]").forEach((b) => b.onclick = () => choose(b.dataset.ev));
    box.querySelector("button:not([disabled])")?.focus({ preventScroll: true });
    if (res == null && C.center) C.center(box); // a new scene: bring the card into view
  }
  function choose(v) {
    const r = st(), p = r.evP; if (!p) return render();
    if (v === "go" && isQ(p.k) && p.k.endsWith("3") && qs(p.k.slice(0, 2)).s === 3.5) { r.evP = { k: p.k.slice(0, 2) + "4", ri: 0, ord: [0, 1, 2] }; save(); render(); return; }
    if (v === "skip" && isQ(p.k) && p.k.endsWith("4")) return;
    if (v === "go" || v === "skip") { r.evP = null; save(); render(); hud(); say(`Floor ${r.fl}. Pop to fight.`); C.center?.($("#bw-grid")); return; }
    if (p.res != null) return render();
    if (v === "x") { const x = stxOf(p.k); if (!x || !stxOn() || C.sv(x[0]) < x[1]) return;
      const res = `${x[3]()}${C.train ? C.train(x[0], true) : ""}${C.xp ? C.xp(2) : ""}`.replace(/\s+/g, " ").trim();
      C.tallySx?.(); r.jr = r.jr || {}; r.jr[p.k] = (r.jr[p.k] || 0) + 1; r.jx = r.jx || {}; r.jx[p.k] = 1; r.evP.res = res; save(); snd("buy"); C.checkAch(); hud(); render(res); return; }
    const s = by[p.k], o = s[4](r, p)[+v]; if (!o || o[2]) return;
    const res = o[1](); r.jr = r.jr || {};
    if (isH(p.k)) { r.hc = r.hc || {}; const t = typeof res === "string" ? res : res?.t || ""; r.hc[p.k + ":" + v] = t.length > 220 ? t.slice(0, 217) + "..." : t; } // resident journal
    if (res && res.next) { r.jr[p.k] = (r.jr[p.k] || 0) + 1; r.evP = { k: res.next, ri: p.ri, ord: p.ord, pre: res.t }; save(); snd("buy"); render(); return; }
    if (isH(p.k)) { const root = p.k.replace(/2$/, ""); r.hz = r.hz || {}; r.hz[root] = 1; }
    if (r.evP) r.evP.res = res; r.jr = r.jr || {}; r.jr[p.k] = (r.jr[p.k] || 0) + 1; save(); snd("buy"); C.checkAch(); render(res);
  }
  const hide = () => { const box = $("#cr-ev"); if (box) { box.hidden = true; } const g = $("#bw-grid"); if (g) g.hidden = false; };
  // Bag section: on/off, goblin standing, and the journal of scenes found.
  function bag() {
    const r = st(), on = r.sto !== false;
    return `<h3 class="cr-h">Stairwell stories <span class="muted sm">${seenN()}/${ST.length}</span></h3><div class="chips" role="radiogroup" aria-label="Stairwell stories"><button class="chip" role="radio" aria-checked="${on}" data-cr="sto1">On</button><button class="chip" role="radio" aria-checked="${!on}" data-cr="sto0">Off</button></div>
      <p class="clk-note">${on ? `Short choice scenes between some floors. Always skippable. Goblins think you're: <b>${gsWord(r.gs)}</b>.` : "Off: floors go straight to the next sheet."}</p>
      ${QUESTS.filter((q) => qs(q.id).s > 0).map((q) => { const x = qs(q.id), n = Math.min(4, Math.floor(x.s)), live = x.s < 3.5;
        return `<p class="cr-q"><b>Quest: ${esc(q.name)}</b> <span class="muted sm">${n}/${QN}</span><br>${esc(q.hint[n])}${live ? (x.c >= QGAP ? " Next lead could turn up any floor now." : ` Next lead in about ${QGAP - x.c} floor${QGAP - x.c === 1 ? "" : "s"}.`) : ""}</p>`; }).join("")}
      <ul class="cr-jr">${ST.map((s) => `<li class="${r.jr?.[s[0]] ? "" : "cr-un"}">${r.jr?.[s[0]] ? esc(s[1]) : "???"}</li>`).join("")}</ul>
      ${hjHtml(r)}
      ${(() => { const n = HS.filter((h) => r.jr?.[h[0]]).length, now = SZ(); return `<h3 class="cr-h">Holiday stories <span class="muted sm">${n}/${HS.length}</span></h3><p class="clk-note">${now && HS.some((h) => h[5] === now.k) ? `${esc(now.name)} stories are around right now.` : "They show up while holiday visitors are around."}</p><ul class="cr-jr">${HS.map((h) => `<li class="${r.jr?.[h[0]] ? "" : "cr-un"}">${r.jr?.[h[0]] ? esc(h[0].startsWith("lore_") ? `Bramble: ${SNAME[h[5]]}` : h[1]) : `??? <span class="sm">(${esc(SNAME[h[5]])})</span>`}</li>`).join("")}</ul>`; })()}`;
  }
  const active = () => { const r = st(); return r.bf && r.bf.fl === r.fl ? r.bf.k : null; };
  const chip = () => { const k = active(); return k ? `<span class="cr-bf" title="${esc(BUFF[k][1])}">${esc(BUFF[k][0])}<span class="sm"> · ${esc(BUFF[k][1])}</span></span>` : ""; };
  const qEndOf = (id) => (qs(id).s >= 4 ? qs(id).end : null);
  // Resident journal: one fold-out page per Wing resident you've met. Choices you've tried show what happened; the rest stay ???.
  const lbl = (l) => l.replace(/ \([\d,.]+[kKmM]? gold\)/, "");
  function hjHtml(r) {
    if (!C.hauntOk?.() && !Object.keys(r.hz || {}).length) return "";
    const pages = HROOT.map((h) => { const k = h[6], met = r.jr?.[h[0]] || r.jr?.[h[0] + "2"];
      if (!met) return `<li class="cr-hj cr-un">??? <span class="sm muted">Not met yet</span></li>`;
      const sc = [h, by[h[0] + "2"]].filter(Boolean), rows = sc.flatMap((x) => x[4](r, {}).map((o, i) => [x[0] + ":" + i, lbl(o[0])]));
      const found = rows.filter(([id]) => r.hc?.[id] != null).length, g = C.gob?.(k), won = r.hkBy?.[k] || 0;
      return `<li class="cr-hj"><details><summary>${C.face ? `<span class="cr-hj-f">${C.face(k)}</span>` : ""}<b>${esc(h[1])}</b> <span class="sm muted">${found}/${rows.length} choices</span></summary>
        ${g ? `<p class="sm">${esc(g[4])}</p>` : ""}<p class="sm muted">Met ${r.jr?.[h[0]] || 1} time${(r.jr?.[h[0]] || 1) === 1 ? "" : "s"}.${won ? ` Beaten in a fight ${won} time${won === 1 ? "" : "s"}.` : ""}</p>
        <ul class="cr-hj-c">${rows.map(([id, l]) => r.hc?.[id] != null ? `<li><b>${esc(l)}</b><br><span class="sm">${esc(r.hc[id] || "...")}</span></li>` : `<li class="cr-un">??? <span class="sm muted">(not tried)</span></li>`).join("")}</ul></details></li>`; }).join("");
    return `<h3 class="cr-h">Haunted encounters <span class="muted sm">${hzN()}/${HROOT.length}</span></h3><p class="clk-note">Wing residents who wander onto regular floors. Tap a name for its journal page: what you tried and what happened. Fight options put them on the next sheet for 4x gold and a treasure.</p><ul class="cr-hjl">${pages}</ul>`;
  }
  const hzN = () => HROOT.filter((h) => st().hz?.[h[0]]).length;
  const holN = () => HS.filter((h) => st().jr?.[h[0]]).length;
  return { hzN, hzTot: HROOT.length, holN, holTot: HS.length, qEndOf, maybe, force, render, hide, bag, active, chip, seenN, N: ST.length, pending: () => !!st().evP };
};
