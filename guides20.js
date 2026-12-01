/* Facial hair guides (v118). grp "beard". Shaving, stubble, growing, trimming, washing, skin trouble, low-energy setup.
   Skin advice mainly from the American Academy of Dermatology. Not medical advice. */
(() => {
const AADSH = ["American Academy of Dermatology: How to shave", "https://www.aad.org/public/everyday-care/skin-care-basics/hair/how-to-shave"];
const AADBD = ["American Academy of Dermatology: A dermatologist's top tips for a healthy beard", "https://www.aad.org/public/everyday-care/skin-care-secrets/face/healthy-beard"];
const AADRB = ["American Academy of Dermatology: Razor bump remedies", "https://www.aad.org/public/everyday-care/skin-care-basics/hair/razor-bump-remedies"];
const AADDIY = ["American Academy of Dermatology: DIY treatment for 5 common beard problems", "https://www.aad.org/public/everyday-care/skin-care-secrets/face/diy-treatment-common-beard-problems"];
const AADSD = ["American Academy of Dermatology: Seborrheic dermatitis self-care", "https://www.aad.org/public/diseases/a-z/seborrheic-dermatitis-self-care"];
const AADFH = ["American Academy of Dermatology: How to care for facial hair (press release)", "https://www.globenewswire.com/en/news-release/2021/12/15/2353057/0/en/How-to-Care-for-Facial-Hair-American-Academy-of-Dermatology.html"];
const YALE = ["Yale Medicine: Itchiness, acne, and skin irritation under facial hair", "https://www.yalemedicine.org/news/beard-mustache-skin-problems"];
const GQTR = ["GQ: How to trim your beard, according to a barber", "https://www.gq.com/story/how-to-trim-your-beard"];
const BBGROW = ["The Barber Board: How to grow a beard, week by week", "https://thebarberboard.com/guides/how-to-grow-a-beard-properly/"];
const STROKE = ["StrokEngine: Assistive devices for grooming (PDF)", "https://strokengine.ca/wp-content/uploads/2020/06/adgroomingdressingpreparingandeatingmeals.pdf"];
const IOWAAT = ["Iowa Assistive Technology: Personal care tips (PDF)", "https://iowaat.org/wp-content/uploads/2021/04/Assistive-Technology-Tips.docx.pdf"];
const ALSG = ["ALS Therapy Development Institute: Grooming tips", "https://www.als.net/als-daily-living-guide/grooming/"];

const NOTE = "Not medical advice. A dermatologist is the expert on skin under facial hair.";
const M = (o) => ({ head: ["fine", "scattered"], loc: ["home"], who: ["alone"], ...o, kw: [...new Set([...(o.kw || []), "beard", "facial hair", "shave", "shaving", "grooming", "mustache", "moustache", "stubble", "trim"])] });

window.GUIDES = window.GUIDES || [];
window.GUIDES.push(
{
  id: "beardpick", grp: "beard", title: "Pick Your Facial Hair Style", short: "Clean shave, stubble, or beard, by effort", mins: 5, e: 1,
  voice: "There's no right face. There's the one you can keep up on a bad week. Pick by effort first, looks second.",
  callouts: ["Clean shave: most work. Every 1 to 3 days.", "Stubble: one trimmer guard, every few days.", "Short beard: least daily work. Neckline weekly.", "Full beard: wash, oil, comb daily. Shape monthly."],
  steps: [
    "Count your real energy. A clean shave every day or two is the most hands-on. A short beard is the least.",
    "Clean shave: smooth, but daily-ish work, and the most likely to give razor bumps and nicks. Best if you like the routine or have to for work.",
    "Stubble: a trimmer with one guard, every 2 to 4 days. Looks intentional, and there's no blade near your skin.",
    "Short beard (about a quarter to half an inch): trim the length every week or two, clean the neckline weekly. The best effort-to-looks ratio for most people.",
    "Full beard: daily wash, a little oil, a comb. A barber shapes it every 4 to 6 weeks. More upkeep than it looks.",
    "Get razor bumps every time you shave? Dermatologists say growing a beard is the one fix that clears them for good.",
    "Numb patches on your face, shaky hands, or balance trouble at the sink? Go stubble or short beard with an electric trimmer. See Grooming on Low-Energy Days.",
    "Try it for a month before you judge. Every style looks rough at week two."
  ],
  shortcut: "Low energy: short beard or stubble with one trimmer guard. Bumps: grow it. Like the ritual: clean shave.",
  avoid: ["Don't pick the style that needs the most upkeep on your worst week.", "Don't judge a new beard before week four.", "Don't keep shaving through constant bumps; that's your skin voting."],
  sources: [AADRB, AADBD, BBGROW],
  m: M({ kw: ["which beard", "beard style", "should i grow a beard", "clean shaven", "goatee", "beard or shave"] })
},
{
  id: "beardshave", grp: "beard", title: "A Clean Shave Without the Burn", short: "Dermatologist steps for fewer nicks and bumps", mins: 10, e: 2,
  voice: "A good shave is mostly prep and patience. The razor is the last thing that matters, as long as it's sharp.",
  callouts: ["Warm and wet first: end of shower or a warm cloth.", "Cream on, let it sit a minute.", "With the grain, short strokes, rinse each pass.", "Cool rinse, moisturizer, dry the razor."],
  steps: [
    "Shave at the end of your shower or right after. Warm water softens the hair. No shower? Hold a warm, wet washcloth on your face for a few minutes.",
    "Sit if you can. Rest your elbow on the counter to steady your hand.",
    "Put on shaving cream or gel. Sensitive skin: pick one labeled for sensitive skin. Let it sit a minute or two, and never shave dry.",
    "Find your grain once: run your fingers over your stubble. The smooth direction is with the grain. Under the chin it often changes direction.",
    "Shave with the grain, in short strokes. Don't go over the same spot more than twice. Don't press hard and don't stretch the skin tight.",
    "Rinse the razor after every swipe.",
    "Rinse your face with cool water, pat dry, and put on a fragrance-free moisturizer. If an aftershave stings, stop using it.",
    "Dry the razor and keep it out of the shower. Change the blade, or toss a disposable, after 5 to 7 shaves.",
    NOTE
  ],
  shortcut: "End of shower, cream sits a minute, with the grain, short strokes, rinse each pass, cool rinse, moisturize. New blade every 5 to 7 shaves.",
  avoid: ["Don't shave dry, even with an electric.", "Don't shave against the grain if you get bumps.", "Don't use a dull blade. It causes more bumps than anything else.", "Don't leave the razor in the shower."],
  sources: [AADSH, AADRB, AADBD],
  m: M({ kw: ["how to shave", "razor burn", "nicks", "cuts shaving", "close shave", "shaving cream", "blade"] })
},
{
  id: "beardstub", grp: "beard", title: "Stubble That Looks on Purpose", short: "One trimmer, one guard, a clean neck", mins: 6, e: 1,
  voice: "Stubble done right reads as a choice. The trick is one length everywhere and a clean neck.",
  callouts: ["Same guard, whole face, every 2 to 4 days.", "Clean neck below the line.", "Tidy stray hairs on the cheeks.", "Moisturizer with SPF while skin shows."],
  steps: [
    "Pick a guard: about 3 to 5 millimeters (often labeled #1 to #2) is classic stubble. Start one size longer; you can always go shorter.",
    "Trim on a dry face. Go against the grain with a guard on for an even length.",
    "Do it every 2 to 4 days. Make it a repeat task here so you don't have to remember.",
    "Neck: place two fingers above your Adam's apple. Everything below that, take off with the guard removed. It keeps stubble from looking forgotten.",
    "Cheeks: only remove the obvious stray hairs high on the cheekbone. Leave the natural edge.",
    "Your skin still shows at this length, so use a moisturizer with SPF 30 or higher during the day.",
    "Get ingrown hairs at this stage? A gentle face scrub once or twice a week, then moisturize.",
    "Brush the trimmer clean and oil the blades when it starts to pull."
  ],
  shortcut: "One guard, whole face, every 2 to 4 days. Neck clean below two fingers above the Adam's apple. SPF moisturizer.",
  avoid: ["Don't mix guard lengths on different parts of your face.", "Don't carve a sharp cheek line; it looks drawn on.", "Don't let the neck grow wild."],
  sources: [AADBD, GQTR],
  m: M({ kw: ["stubble", "five oclock shadow", "trimmer guard", "short beard", "scruff"] })
},
{
  id: "beardgrow", grp: "beard", title: "Growing a Beard: The First 3 Months", short: "Get through the itch and the awkward weeks", mins: 5, e: 1,
  voice: "Everybody's beard looks bad at week three. Most people quit there. The ones who don't, get beards.",
  callouts: ["Weeks 1 to 2: stubble. Just keep the neck tidy.", "Weeks 3 to 5: the itch. Wash and moisturize daily.", "Weeks 5 to 8: messy. Brush it, don't shape it.", "Week 8 to 10: first shaping, ideally a barber."],
  steps: [
    "Pick a start day and stop shaving. Only tidy the neck if you must.",
    "Weeks 3 to 5 itch. That's normal: the cut tips are growing past the skin. Wash daily with a gentle cleanser, then moisturize the skin under the hair. Beard oil works if your skin is normal or dry.",
    "Patchy at week four? Cheeks usually grow slower than chin and mustache. Longer hair covers most gaps by month three.",
    "Weeks 5 to 8 look messy. Brush or comb it down every day. Don't trim the shape yet; early trimming is how beards end up small.",
    "Mustache in your mouth? Trim just the hairs that hang over your lip.",
    "Around week 8 to 10, get a barber to set the neckline and cheek line once. After that, you just follow their lines at home.",
    "Hands off. Touching and stroking spreads dirt to the skin underneath and causes breakouts.",
    "Itch with redness, flakes, or bumps that won't settle? See Itch, Flakes, and Bumps.",
    NOTE
  ],
  shortcut: "Stop shaving, wash and moisturize daily through the itch, don't shape until week 8, then let a barber set the lines once.",
  avoid: ["Don't quit in week three.", "Don't trim the shape before week six to eight.", "Don't scratch; moisturize instead."],
  sources: [BBGROW, AADBD, AADFH],
  m: M({ kw: ["grow a beard", "growing beard", "beard itch", "patchy beard", "how long beard", "beard stages"] })
},
{
  id: "beardtrim", grp: "beard", title: "Trim and Line Up a Beard", short: "Length, neckline, cheeks, and mustache", mins: 15, e: 2,
  voice: "Most home trims go wrong in two ways: the neckline too high, and the cheek line too low. Avoid those and you're ahead of most beards.",
  callouts: ["Dry, combed, guard one size longer than you think.", "Neckline: two fingers above the Adam's apple.", "Cheek line: natural edge, strays only.", "Mustache: just off the lip, comb then trim."],
  steps: [
    "Trim dry and combed. Wet hair looks longer and you'll take off too much.",
    "Sit facing a mirror with good light. Elbows on the counter.",
    "Length: put on a guard one size longer than you want. Run it over cheeks, jaw, and chin. Go shorter next time if you need to.",
    "Neckline: look straight ahead. Place two fingers above your Adam's apple. That's the bottom center of your beard.",
    "Remove the guard. Make a small mark at that point, then curve the line up toward the back of each earlobe in short strokes. Do one side, then match the other.",
    "Take off everything below the line. A razor after gives a cleaner edge if you want it.",
    "Cheek line: comb the hair down. Remove only the stray hairs above where the beard thickens. Don't drop the line.",
    "Mustache: comb it down and trim only what hangs past the top of your lip. Small snips with scissors or the trimmer edge.",
    "Clean up: brush the trimmer, then moisturize. Neckline weekly, length every 1 to 3 weeks, or let a barber do the shape every 4 to 6 weeks.",
  ],
  shortcut: "Dry and combed, guard one size long, neckline two fingers above the Adam's apple curving to the earlobes, cheeks strays only, mustache off the lip.",
  avoid: ["Don't set the neckline at the jaw. It makes a double chin look.", "Don't trim wet.", "Don't freehand the mustache over your lip.", "Don't chase even by going shorter and shorter. Stop and come back tomorrow."],
  sources: [GQTR, AADBD],
  m: M({ kw: ["trim beard", "beard neckline", "line up", "cheek line", "trim mustache", "beard shape", "neckbeard"] })
},
{
  id: "beardwash", grp: "beard", title: "Beard Care: Wash, Moisturize, Comb", short: "The three-step daily routine", mins: 4, e: 1,
  voice: "A good beard is mostly the skin under it. Three steps, a few minutes, done.",
  callouts: ["Gentle cleanser, circles down to the skin.", "Lukewarm rinse, pat almost dry.", "Moisturizer or oil while damp.", "Comb it through and shape."],
  steps: [
    "Wash your face and beard once a day with a gentle cleanser, not bar soap. Massage it in circles down to the skin. In the shower counts.",
    "Pick a cleanser by skin: oily or breakout-prone, a gel with salicylic acid labeled non-comedogenic. Dry, a hydrating fragrance-free one. Sensitive, soap-free and fragrance-free.",
    "Rinse well with lukewarm water. Pat dry with a clean towel, leaving it a little damp.",
    "Moisturize right away, through the hair to the skin. Breakout-prone: beard conditioner. Normal or dry: beard oil. Sensitive: a plain fragrance-free moisturizer.",
    "Use a little. A few drops of oil is plenty; you can add more.",
    "Comb while it's damp to untangle and shape. A brush helps lift flakes on longer beards.",
    "Then hands off for the day. Touching spreads germs to the skin underneath.",
    "Low-energy version: rinse in the shower, three drops of oil, comb. That's enough."
  ],
  shortcut: "Gentle cleanser to the skin, lukewarm rinse, pat almost dry, moisturizer or a few drops of oil, comb. Hands off.",
  avoid: ["Don't wash with harsh bar soap or very hot water.", "Don't skip moisturizer because your skin is oily.", "Don't drown it in oil."],
  sources: [AADBD, AADFH],
  m: M({ kw: ["wash beard", "beard oil", "beard balm", "beard conditioner", "beard routine", "beard care", "soft beard"] })
},
{
  id: "beardfix", grp: "beard", title: "Itch, Flakes, and Bumps", short: "Beard dandruff, razor bumps, breakouts", mins: 6, e: 1,
  voice: "Most beard skin trouble has a boring fix that works if you stick with it for a few weeks. Here's how to tell them apart.",
  callouts: ["Flakes and greasy red patches: beard dandruff.", "Bumps after shaving: ingrown hairs.", "Pimples under the beard: breakouts.", "Not clearing in a few weeks: dermatologist."],
  steps: [
    "Flakes, itch, and red or greasy patches: usually beard dandruff (seborrheic dermatitis). Very common.",
    "For flakes: brush the beard gently each day before washing to lift the scale. Then wash the beard at least once a week with a dandruff shampoo. The AAD names ketoconazole 1% as one option. Follow the label.",
    "Small, sore bumps after shaving, worse with curly or coarse hair: razor bumps (ingrown hairs). Never pick at them or pluck a hair out of one.",
    "For razor bumps: grow it out if you can. Bumps usually fade within a month and clear by three. If you have to shave, follow the shave guide: warm prep, with the grain, single passes, sharp blade.",
    "Pimples under the beard: wash daily with a gel cleanser labeled non-comedogenic, and use beard conditioner instead of heavy oil.",
    "Itchy and dry only: more moisturizer, lukewarm water, and a fragrance-free cleanser. A new oil or balm started it? Stop that product.",
    "See a dermatologist if it isn't better after a few weeks, or for pain, pus, spreading redness, broken skin, or patches of hair falling out.",
    NOTE
  ],
  shortcut: "Flakes: brush, then dandruff shampoo weekly. Razor bumps: grow it out or shave with the grain. Breakouts: gel cleanser and conditioner. Not better in weeks: dermatologist.",
  avoid: ["Don't pick or pluck bumps.", "Don't scrub hard; gentle wins.", "Don't keep piling on new products. Change one thing at a time."],
  sources: [AADDIY, AADSD, AADRB, YALE],
  m: M({ head: ["fine", "scattered", "sore"], kw: ["beard dandruff", "flaky beard", "razor bumps", "ingrown hair", "beard itch", "beard rash", "beard acne", "seborrheic"] })
},
{
  id: "beardeasy", grp: "beard", title: "Grooming on Low-Energy Days", short: "Seated, electric, and decided ahead", mins: 5, e: 1,
  voice: "Grooming shouldn't cost a whole morning. Set it up once so a tired day is ten minutes sitting down.",
  callouts: ["Sit, elbows on the counter.", "Electric trimmer, one guard you never change.", "Everything in one basket.", "Repeat task on a good-energy day."],
  steps: [
    "Sit down for it. A stool at the sink or a hand mirror at the table. Rest your elbows on the counter so your arms don't tire.",
    "Use an electric trimmer or shaver. If any part of your face feels numb or different, skip blades entirely; electric is much less likely to cut.",
    "Pick one guard and leave it on. No decisions, same result every time.",
    "Keep it all in one basket: trimmer, comb, cleanser, oil, small towel. Grab it, sit, done.",
    "Heat makes MS fatigue worse. Groom after a lukewarm shower, not a hot one, or with a cool washcloth at the table.",
    "Weak or shaky grip? A foam tube over the handle or a strap holder makes the trimmer easier to hold. An occupational therapist can suggest more.",
    "Make it a repeat task on the day you usually have the most energy. Neckline weekly is enough for most beards.",
    "Outsource the hard part: a barber shape every 4 to 6 weeks, or ask someone you trust to clean up the back of your neck.",
    "Skipped a week? Nothing bad happened. Pick it back up next good day."
  ],
  shortcut: "Sit, elbows down, electric with one guard that stays on, one basket, lukewarm not hot, weekly repeat task on your good day.",
  avoid: ["Don't stand at the sink if your balance is off.", "Don't use a blade on numb skin.", "Don't groom right after a hot shower on a heat-sensitive day."],
  sources: [STROKE, IOWAAT, ALSG],
  m: M({ head: ["cantstart", "overwhelmed", "fine"], fuel: [1, 2], kw: ["tired shave", "electric razor", "shaving with ms", "shaky hands", "numb face", "easy grooming", "disability shaving"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
