/* Next Move field guides, part 9: Things That Go Bump. grp "bump". Real folklore, delivered with a straight face. */
(() => {
const EPA = ["EPA: Carbon monoxide's impact on indoor air quality", "https://www.epa.gov/indoor-air-quality-iaq/carbon-monoxides-impact-indoor-air-quality"];
const COH = ["IFLScience: A lot of hauntings can be attributed to carbon monoxide", "https://www.iflscience.com/an-awful-lot-of-hauntings-can-be-attributed-to-carbon-monoxide-poisoning-69447"];
const HH = ["Wikipedia: Haunted house (proposed causes)", "https://en.wikipedia.org/wiki/Haunted_house"];
const TANDY = ["Tandy and Lawrence: The Ghost in the Machine (1998, PDF)", "https://me308-siow.class.uic.edu/wp-content/uploads/sites/783/2024/11/A_Ghost_in_the_Machine.pdf"];
const INFRA = ["Wikipedia: Infrasound and ghost sightings", "https://en.wikipedia.org/wiki/Infrasound"];
const HE = ["Historic England: What are witches' marks?", "https://historicengland.org.uk/whats-new/features/discovering-witches-marks/what-are-witches-marks/"];
const IRON = ["Wikipedia: Iron in folklore", "https://en.wikipedia.org/wiki/Iron_in_folklore"];
const WB = ["Museum of Witchcraft and Magic: Spirit bottle (witch bottle)", "https://museumofwitchcraftandmagic.co.uk/object/spirit-bottle-witch-bottle/"];
const WBMD = ["Maryland MAC Lab: A witch bottle (PDF)", "https://apps.jefpat.maryland.gov/curatorschoice/pdfs/2009-08.pdf"];
const SALT = ["The Salt Almanac: Salt at the door", "https://saltalmanac.com/folklore/salt-at-the-door"];
const SAMH = ["Ireland.ie: The world of Samhain in Irish folklore", "https://www.ireland.ie/en/halloween/the-world-of-samhain-in-irish-folklore/"];
const MIRR = ["Mental Floss: Why mirrors are covered after death", "https://www.mentalfloss.com/culture/folklore-mythology/why-cover-mirrors-after-death"];
const POLT = ["Britannica: Poltergeist", "https://www.britannica.com/topic/poltergeist-occultism"];
const VAMP = ["New World Encyclopedia: Vampire (folk beliefs)", "https://www.newworldencyclopedia.org/entry/Vampire"];
const VAMP2 = ["Dark Slavic Lore: The original Slavic vampire", "https://darkslaviclore.com/myths/slavic-vampires"];
const WOLF = ["Britannica: Werewolf", "https://www.britannica.com/art/werewolf"];
const WOLF2 = ["Wikipedia: Werewolf (folk beliefs and remedies)", "https://en.wikipedia.org/wiki/Werewolf"];
const GHUL = ["Britannica: Ghoul", "https://www.britannica.com/topic/ghoul"];
const GHUL2 = ["Cultural Analysis (UC Berkeley): The mythical ghoul in Arabic culture", "https://www.ocf.berkeley.edu/~culturalanalysis/volume8/vol8_article3.html"];
const ZCDC = ["CDC Emerging Infectious Diseases: Zombies, a pop culture resource for public health", "https://wwwnc.cdc.gov/eid/article/19/5/ad-1905_article"];
const ZHIST = ["Hoermann: The zombie and the Haitian Revolution (PDF)", "https://knowledge.lancashire.ac.uk/id/eprint/16036/1/R_Hoermann_Figures%20of%20terror_The%20zombie%20and%20the%20Haitian%20Revolution_clok.pdf"];
const FAE = ["British Fairies: Talismans against faery folk", "https://britishfairies.wordpress.com/2017/02/06/from-fairies-guard-me-talismans-against-faery-folk/"];
const FAE2 = ["The Emerald Isle: When fairies attack", "https://emeraldisle.ie/when-fairies-attack"];
const BAN = ["National Geographic: Ireland's wailing banshees", "https://www.nationalgeographic.com/travel/article/the-tortured-tales-of-irelands-wailing-wraiths"];
const BAN2 = ["Wikipedia: Banshee", "https://en.wikipedia.org/wiki/Banshee"];
const USCCB = ["USCCB: Exorcism", "https://www.usccb.org/prayer-and-worship/sacraments-and-sacramentals/sacramentals-blessings/exorcism"];
const DYB = ["Britannica: Dybbuk", "https://www.britannica.com/topic/dybbuk-Jewish-folklore"];
const JINN = ["IslamQA: Protection from the jinn", "https://islamqa.info/en/answers/10513"];
const SPCC = ["Cleveland Clinic: Sleep paralysis", "https://my.clevelandclinic.org/health/diseases/21974-sleep-paralysis"];
const HAG = ["PubMed: The Old Hag phenomenon as sleep paralysis", "https://pubmed.ncbi.nlm.nih.gov/699620/"];
const HAG2 = ["Wikipedia: Sleep paralysis in folklore", "https://en.wikipedia.org/wiki/Sleep_paralysis_in_folklore"];
const EYE = ["BBC Culture: The strange power of the evil eye", "https://www.bbc.com/culture/story/20180216-the-strange-power-of-the-evil-eye"];
const EYE3 = ["Wikipedia: Evil eye", "https://en.wikipedia.org/wiki/Evil_eye"];
const EYE2 = ["Mental Floss: The meaning and history of the evil eye", "https://www.mentalfloss.com/culture/folklore-mythology/meaning-history-evil-eye"];
const LLOR = ["TSHA Handbook of Texas: La Llorona", "https://www.tshaonline.org/handbook/entries/la-llorona"];
const LLOR2 = ["Library of Congress Folklife: La Llorona, roots and branches", "https://blogs.loc.gov/folklife/2021/10/la-llorona-roots-branches-and-the-missing-link-from-spain/"];
const KAPPA = ["Wikipedia: Kappa (folklore)", "https://en.wikipedia.org/wiki/Kappa_(folklore)"];
const JIANG2 = ["South China Morning Post: What are Chinese hopping zombies?", "https://www.scmp.com/magazines/style/news-trends/article/3107548/halloween-special-what-are-chinese-hopping-zombies-meet"];
const JIANG3 = ["National Geographic: Origins of vampires, zombies, and werewolves", "https://www.nationalgeographic.com/history/history-magazine/article/tracing-the-origins-of-vampires-zombies-and-werewolves"];
const ZBRIT = ["Britannica: Zombie (Haitian origins)", "https://www.britannica.com/topic/zombie-fictional-creature"];
const JIANG = ["Wikipedia: Jiangshi", "https://en.wikipedia.org/wiki/Jiangshi"];
const WISP = ["American Chemical Society: Ghost lights and bog bodies", "https://www.acs.org/pressroom/tiny-matters/bog-bodies.html"];
const WISP2 = ["Science News Explores: Swamp gas and will-o'-the-wisps", "https://www.snexplores.org/article/swamp-gas-methane-will-o-wisp-chemistry"];
const CHUPA = ["Texas A&M AgriLife: Unmasking the chupacabra", "https://agrilifetoday.tamu.edu/2024/10/15/unmasking-the-chupacabra/"];
const CHUPA2 = ["Texas Parks & Wildlife Magazine: What was that?", "https://tpwmagazine.com/archive/2010/sep/legend/"];

const B = (o) => ({ head: ["bored", "fine", "anxious"], loc: ["home"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "ghost", "monster", "paranormal", "folklore", "spooky", "haunted", "bump in the night"])] });

window.GUIDES.push(
{
  id: "bumpid", grp: "bump", title: "Field ID: What Is Going Bump?", short: "Start here. Triage the night", mins: 5, e: 1,
  voice: "Every professional begins the same way: rule out the boring killers, then identify the interesting ones.",
  callouts: ["Smoke and CO alarms: check first.", "Where and when it happens.", "Something at the window: note it.", "Match it to a guide."],
  steps: [
    "Step zero, non-negotiable: smell gas, hear a CO alarm, or feel dizzy, headachy, or sick and confused? Get out and call 911. Carbon monoxide has caused more \"hauntings\" than any ghost on record.",
    "Someone inside who shouldn't be? That isn't folklore. Use the intruder guide and call 911.",
    "Now classify. Where is it? In the house (ghost, poltergeist, hag), outside after dark (fae, ghoul, lights), by water (La Llorona, kappa), or at a graveside (vampire, zombie, jiangshi).",
    "When? Always at night, every night: check the furnace, pipes, and attic first. Only when you're falling asleep or waking up: read The Old Hag.",
    "What does it do? Knocks and moves things: Poltergeist. Wails before bad news: Banshee. Leads you off the path: fae or will-o'-the-wisp. Wants in: almost everything. Wants you to bow: kappa.",
    "Count your witnesses. One person at 3 a.m. after no sleep is a sleep guide. Four people at noon is a story worth keeping.",
    "Log it in the List: date, time, sound, weather, what was running. Patterns usually point at the furnace.",
    "Pick the matching guide in this section. Each one gives the traditional remedy and the practical one."
  ],
  shortcut: "Battery-powered CO alarm, fresh batteries, every sleeping floor. Most ghosts never recover from this.",
  avoid: ["Don't investigate a smell of gas or a beeping alarm. Leave first, wonder later.", "Don't call a ghost hunter before you call an HVAC tech. One of them carries a CO meter."],
  sources: [EPA, COH, HH],
  m: B({ head: ["anxious", "scattered", "fine", "bored"], kw: ["what is it", "noise at night", "strange noise", "haunting", "start", "triage", "identify", "creature"] })
},
{
  id: "bumpreal", grp: "bump", title: "It's Probably Not a Ghost", short: "The real causes, ranked by likelihood", mins: 20, e: 2,
  voice: "A good investigator respects the supernatural enough to eliminate everything else first.",
  callouts: ["Fuel-burning appliances: CO.", "Pipes: water hammer and ticking.", "Attic: raccoons, squirrels, rats.", "Fans and vents: infrasound."],
  steps: [
    "Carbon monoxide. In 1921 a family described footsteps, figures, and being watched in their new house. The diagnosis was a faulty furnace. If anything burns fuel in your home, have a working CO alarm.",
    "Pipes. Bangs after a tap shuts off are water hammer. Ticks and pops at night are pipes and ducts cooling. See the Fix it guides.",
    "Animals. Scratching at dusk and dawn, or running overhead, is usually raccoons, squirrels, or rats. Ghosts don't leave droppings.",
    "Infrasound. In 1998 engineer Vic Tandy traced a grey figure in his lab to a new fan putting out sound near 19 Hz, too low to hear. Switch it off and the ghost vanished. Check fans, vents, and appliances.",
    "Settling and wind. Wood and drywall creak as temperatures drop. Drafts slam doors and swing hanging things.",
    "Your brain. Tired brains find faces in patterns and hear voices in fans. That's normal wiring, not a sign of anything wrong.",
    "Still unexplained after all that? Congratulations. Continue to the creature guides with a clear conscience."
  ],
  shortcut: "Turn off one appliance at a time for a night each. When the ghost stops, you've found it.",
  avoid: ["Don't ignore headaches that improve when you leave the house. That points at CO, not spirits.", "Don't reach into an attic or crawlspace with a wild animal in it. Call animal control or a wildlife removal service."],
  sources: [COH, EPA, TANDY, INFRA, HH],
  m: B({ head: ["anxious", "fine", "bored"], kw: ["explain", "noises", "creaking", "knocking", "pipes", "attic", "carbon monoxide", "infrasound", "skeptic", "not a ghost", "real cause"] })
},
{
  id: "bumphouse", grp: "bump", title: "Haunt-Proof the House", short: "Iron, salt, marks, and bottles", mins: 20, e: 1,
  voice: "For about a thousand years, the best defense against the uninvited has been a strong threshold and good ironwork.",
  callouts: ["Horseshoe over the door.", "Salt line on the sill.", "Daisy wheel mark near the hearth.", "Witch bottle by the threshold."],
  steps: [
    "Doors and windows are where everything gets in. Tradition protects those first, then the chimney.",
    "Iron. Cold iron was said to repel fairies, witches, and spirits. Hang a horseshoe over the door. Points up keeps the luck in; points down pours it over you. Both camps are sure they're right.",
    "Salt. A line of salt across a threshold or sill was believed to stop witches and spirits from crossing. Japanese shops still set small cones of salt by the door.",
    "Marks. English builders carved daisy wheels, overlapping Vs, and mesh patterns near doors, windows, and fireplaces. Historic England has recorded hundreds. A chalk or pencil version washes off.",
    "Bottles. A witch bottle was a sealed jar of pins, nails, and less pleasant liquids, buried under the hearth or threshold. A modern one with nails, rosemary, and vinegar is less upsetting to the next homeowner.",
    "Bells and rowan. A bell on the door and a rowan sprig over it show up across Britain and Scandinavia.",
    "Set it and forget it. Wards were installed once and trusted. Checking them nightly is how a ward becomes a worry."
  ],
  shortcut: "One horseshoe over the front door. Iron, threshold, and luck in a single nail.",
  avoid: ["Don't salt the lawn or garden. It works on plants far better than on spirits.", "Don't carve into a rented home. Landlords are a separate category of haunting."],
  sources: [HE, IRON, SALT, WB, WBMD],
  m: B({ head: ["anxious", "bored", "fine"], kw: ["protect home", "ward", "salt line", "horseshoe", "witch bottle", "witch marks", "iron", "protection"] })
},
{
  id: "bumpghost", grp: "bump", title: "Ghosts: The Polite Eviction", short: "Restless dead, handled with manners", mins: 15, e: 1,
  voice: "Most ghosts, in most traditions, aren't evil. They're lost, unfinished, or simply rude. Address accordingly.",
  callouts: ["Light in the window.", "Mirror covered.", "A place set or an offering.", "Door open, firm words."],
  steps: [
    "Confirm it's a ghost. Read It's Probably Not a Ghost first. Ghosts hate being mistaken for plumbing, but they'll respect your thoroughness.",
    "Identify the type. Irish Samhain lore expected the dead to travel and visit; families left food out and set a place. A visiting relative calls for hospitality, not an exorcist.",
    "Covered mirrors. Many traditions, including Irish and Scottish folk custom, Victorian mourning, and Jewish shiva practice, cover mirrors after a death. The folk reasons vary: so the spirit isn't trapped or confused.",
    "Ask what it wants. Folklore ghosts linger over unfinished business: a debt, a wrong, a missing grave marker. Fixing it is the classic cure.",
    "Then ask it to leave. Open a door or window, state plainly that it's welcome to go, and say it out loud. Firm, not angry.",
    "Mark the house as yours. Light, music, cooking, and company are the oldest ways to say a place belongs to the living.",
    "If it was a loved one, it's fine to keep a candle, photo, or plate for them. Grief keeps its own customs."
  ],
  shortcut: "Open the door, say \"You're free to go,\" and make dinner. Ghosts rarely stay where they're outnumbered by cooking smells.",
  avoid: ["Don't hold a séance on a night you're already scared or exhausted. You'll find what you're looking for whether it's there or not.", "Don't ignore real symptoms because you've decided it's a ghost. Headaches, dizziness, or confusion mean leave and get checked."],
  sources: [SAMH, MIRR, HH, COH],
  m: B({ kw: ["ghost", "spirit", "haunted house", "dead relative", "apparition", "evict ghost", "get rid of ghost"] })
},
{
  id: "bumppolt", grp: "bump", title: "Poltergeists: The Noisy Roommate", short: "Knocks, thrown objects, slammed doors", mins: 15, e: 2,
  voice: "Poltergeist means \"noisy spirit.\" It is less a haunting than a tantrum with a mailing address.",
  callouts: ["Knocking in the walls.", "Things moved or knocked down.", "Doors that slam.", "Your incident log."],
  steps: [
    "Definition. From German \"Polter\" (racket) and \"Geist\" (spirit): a force blamed for unexplained noises, sudden movement, and broken household items.",
    "Classic folklore pattern: activity clusters around one household, often during a stressful stretch, then fades on its own.",
    "Log everything for a week: time, room, what moved, who was home, weather, what was running. Patterns are the best exorcism ever invented.",
    "Check the mundane culprits: water hammer for bangs, drafts for slamming doors, uneven shelves and vibration for sliding objects, and pets for nearly everything.",
    "Reduce the drama. Folk accounts agree: the more attention it gets, the louder it gets. Treat it like a toddler's tantrum and don't reward the noise.",
    "Lower the household stress. Sleep, calm routines, and one fewer crisis have ended more poltergeists than any priest.",
    "Still throwing plates after a quiet week? Read Demons, Jinn and Dybbuks and call your faith's professional."
  ],
  shortcut: "Bubble-level the shelf, latch the door, and log it. Most poltergeists quit when they're boring.",
  avoid: ["Don't film it at 3 a.m. for a week straight. You'll lose sleep, which is the one thing that makes everything spookier.", "Don't rule out a person. If things move when someone is around, have a calm, kind conversation."],
  sources: [POLT, TANDY, HH],
  m: B({ head: ["anxious", "overwhelmed", "fine"], kw: ["poltergeist", "knocking", "things moving", "doors slamming", "objects thrown", "noisy ghost"] })
},
{
  id: "bumpvamp", grp: "bump", title: "Vampires: The Old-World Edition", short: "Seeds, garlic, stakes, and patience", mins: 15, e: 2,
  voice: "Forget the capes. The original Slavic and Balkan vampire was a bloated neighbor who wouldn't stay buried. Villages had procedures.",
  callouts: ["Seeds scattered on the path.", "Garlic at doors and windows.", "Hawthorn or ash stake, on file.", "Crossroads: take the long way."],
  steps: [
    "Know your vampire. Folk vampires, the upir, strigoi, and vrykolakas, were the recently dead, usually blamed for sickness or bad luck in a village. Fangs and charm came much later, in novels.",
    "Seeds. Scatter poppy seeds, millet, or mustard seed on the path or the grave. Folk vampires were compelled to count every one, and dawn would arrive first. Effective, cheap, and ideal for anyone who also cannot leave a count unfinished.",
    "Garlic. Rub it on doors and windows or hang it in the house. It was used to protect both the living and, oddly, the corpse.",
    "Thresholds. Most traditions agree the vampire works the doorways. See Haunt-Proof the House.",
    "The stake. Hawthorn, ash, or aspen. It was a measure for the grave, not a weapon for a fight. File it under \"historical interest only.\"",
    "Why it seemed real: decomposition. Bodies bloat, the skin slips, and the hair and nails seem to grow. To a frightened village, that looked like a corpse that had been busy.",
    "Modern vampire defense: sunlight, a garlic-forward dinner, and a host who knows how to say \"no, you can't come in.\""
  ],
  shortcut: "A jar of poppy seeds by the door. The vampire counts; you sleep.",
  avoid: ["Don't disturb graves. That was a crime then and a crime now.", "Don't eat raw garlic by the fistful for protection. Your stomach will hate it, and garlic is high-FODMAP."],
  sources: [VAMP, VAMP2],
  m: B({ kw: ["vampire", "strigoi", "upir", "garlic", "stake", "dracula", "undead", "seeds"] })
},
{
  id: "bumpwolf", grp: "bump", title: "Werewolves: Containment and Cure", short: "Full moon protocols", mins: 10, e: 1,
  voice: "European werewolf lore offers a surprising number of cures. Very few involve silver.",
  callouts: ["Full moon on the calendar.", "Indoors with the door barred.", "Call them by their name.", "Exhaustion: the classic cure."],
  steps: [
    "Know the lore. Werewolves were tried in courts in parts of Europe from the 15th through 17th centuries. The silver bullet arrived much later and owes most of its fame to fiction.",
    "The tell. In folklore, a werewolf's human form gave hints: eyebrows meeting in the middle, curved fingernails, a wound that matched one dealt to a wolf.",
    "Cure one: exhaustion. Greek and Roman sources prescribed long, hard physical activity until the condition wore off.",
    "Cure two: names. Several traditions held that calling a werewolf by its human or baptismal name three times would break the change.",
    "Cure three: the belt or skin. Some stories blame a wolf-skin belt or cloak. Remove it, burn it, done.",
    "Containment on the night: stay indoors, keep the door shut, and do not take moonlit walks in the woods. This also prevents most real-world problems.",
    "If you're the werewolf: you're just tired and cranky at night. Eat dinner, go to bed, and see the Sleep guide."
  ],
  shortcut: "Call them by name, three times, in a calm voice. Works on werewolves and most moody relatives.",
  avoid: ["Don't follow howling into the woods at night. Real coyotes, real ankles, real trouble.", "Don't treat silver as protection. Folklore says it's mostly decorative."],
  sources: [WOLF, WOLF2],
  m: B({ kw: ["werewolf", "full moon", "lycanthrope", "wolf", "silver bullet", "howling"] })
},
{
  id: "bumpghoul", grp: "bump", title: "Ghouls: Strike Once", short: "Desert shapeshifters and the one-blow rule", mins: 10, e: 1,
  voice: "The ghul of Arabic folklore follows one rule above all others, and it punishes the anxious.",
  callouts: ["Stay on the road.", "Travel with company.", "One blow, then walk away.", "Ignore familiar voices off the path."],
  steps: [
    "Know the ghul. In ancient Arabic folklore, ghuls were a dangerous class of jinn that haunted deserts and graveyards, shifted shape, and lured travelers off the road.",
    "Rule one: the one-blow rule. The only defense was to strike it dead in a single blow. A second blow would bring it back to life.",
    "This means you do not \"make sure.\" The traveler who strikes twice has undone their own work. A one-and-done mindset is required.",
    "Rule two: don't follow. Ghuls imitate a familiar shape or voice to draw you off the path. Nobody you love is calling from the dunes at midnight.",
    "Rule three: company. Folk tales favor groups. A ghul likes a lone traveler.",
    "Modern application: stay on marked paths at night, share your location, and travel in pairs. It defeats ghuls and twisted ankles alike."
  ],
  shortcut: "Decide once, act once, walk away. The one-blow rule applies to arguments too.",
  avoid: ["Don't go back to double-check. The story is quite clear on this.", "Don't take shortcuts across unknown ground at night."],
  sources: [GHUL, GHUL2],
  m: B({ loc: ["home", "out"], kw: ["ghoul", "ghul", "jinn", "desert", "shapeshifter", "graveyard"] })
},
{
  id: "bumpzombie", grp: "bump", title: "Zombies: The Original Haitian Rules", short: "Before the movies got hold of them", mins: 10, e: 1,
  voice: "The zombi of Haitian folklore was never about eating brains. It was about losing your freedom, and the cure was in the kitchen.",
  callouts: ["Salt: the old cure.", "Name and home remembered.", "Plenty of supplies, the modern way.", "Rest and recover."],
  steps: [
    "Know the zombi. In Haitian folklore, a zombi is a body without its soul, controlled by a sorcerer, or a soul without its body. It grew out of the history of slavery: the fear of being worked forever and never free.",
    "Respect it. Zombi lore is part of Haitian culture and religion. Treat it as a tradition, not a joke at a culture's expense.",
    "The cure is salt. Folk belief held that feeding a zombi salt woke it up. It remembered who it was and headed for home.",
    "The movie zombie is a much later American invention. Most of its rules come from films, not from folklore.",
    "Modern preparedness. Public health agencies have used zombies to teach real emergency readiness: water, food, medicine, a plan.",
    "Restock the go-kit. Water, shelf-stable food, a week of medications, a charged power bank, copies of IDs."
  ],
  shortcut: "Pack a go-kit. A zombie plan is just an emergency plan with better marketing.",
  avoid: ["Don't treat a sick, confused person as a \"zombie.\" Confusion and slurred speech can be a stroke: call 911.", "Don't mock the religious side of the tradition. The salt part is plenty fun on its own."],
  sources: [ZBRIT, ZHIST, ZCDC],
  m: B({ kw: ["zombie", "zombi", "undead", "apocalypse", "haiti", "salt", "go kit", "preparedness"] })
},
{
  id: "bumpfae", grp: "bump", title: "Fair Folk Etiquette", short: "Iron, turned coats, and no free food", mins: 15, e: 1,
  voice: "Fairies of British and Irish tradition are not small or sweet. They are neighbors with old laws and long memories. Mind your manners.",
  callouts: ["Iron in the pocket.", "Coat turned inside out.", "Ring of mushrooms: go around.", "Milk and bread left out."],
  steps: [
    "Iron is the great protection. Folklore says the fair folk can't abide forged metal. A nail, a key, or a pocketknife counts.",
    "Lost or turned around? \"Pixie-led\" walkers were told to turn their coat inside out or wear their hat backwards. It breaks the enchantment. A sock works in a pinch.",
    "Don't eat their food. Accept fairy food or drink and you may never leave. Pack your own snack.",
    "Mind your words. Many traditions advise against giving your name, and some say not to say \"thank you,\" which can imply a debt. A warm \"that's kind\" works.",
    "Leave their places alone. Fairy rings, hawthorn trees, and Irish fairy forts were left untouched. Farmers plowed around them and roads have been rerouted.",
    "Stay on good terms. A bowl of milk or a piece of bread left out was the traditional neighborly gesture.",
    "Bread in the pocket was also carried for protection. It doubles as the snack you aren't eating from them."
  ],
  shortcut: "Keys in your pocket and your own snacks. Iron and no fairy food in one move.",
  avoid: ["Don't step inside a mushroom ring. Go around it. Some of those mushrooms are poisonous anyway.", "Don't cut down a lone hawthorn. Irish folklore is serious about this one."],
  sources: [FAE, FAE2, IRON],
  m: B({ loc: ["home", "out"], kw: ["fairy", "fae", "fair folk", "fairy ring", "pixie", "changeling", "iron", "hawthorn"] })
},
{
  id: "bumpbanshee", grp: "bump", title: "Banshee Protocol", short: "The wail is a warning, not a threat", mins: 5, e: 1,
  voice: "The banshee does not cause death. She announces it. Shooting the messenger has never been more pointless.",
  callouts: ["The cry, near water at night.", "A comb on the ground: leave it.", "Call your family.", "Keen, then rest."],
  steps: [
    "Know her. The bean sí, \"woman of the fairy mound,\" is the death messenger of Irish folklore. Her keening cry warns that someone in a family is about to die.",
    "She attends particular families. Old stories tie her to the old Irish families, the O's and the Macs.",
    "She isn't hostile. Her cry is a mourning song, linked to the real tradition of keening women who sang laments at wakes.",
    "Don't pick up a comb you find on the ground. Folklore says it may be hers, and she'll come back for it.",
    "Practical response: call the people you love. A warning you can't verify is still a good excuse to check in.",
    "Ireland's National Folklore Collection, recognized by UNESCO, holds hundreds of banshee accounts if you'd like further reading at a safe distance."
  ],
  shortcut: "Hear wailing? Text your family \"thinking of you.\" Covers banshees, foxes, and guilt.",
  avoid: ["Don't confuse a fox or barn owl with a banshee. Both scream at night and neither is a death notice.", "Don't panic over an omen. Folklore says it's a message, not a sentence you can change by worrying."],
  sources: [BAN, BAN2],
  m: B({ head: ["anxious", "lonely", "fine"], kw: ["banshee", "wailing", "screaming at night", "omen", "irish", "keening"] })
},
{
  id: "bumpdemon", grp: "bump", title: "Demons, Jinn, and Dybbuks", short: "When to call a professional", mins: 10, e: 1,
  voice: "Every major tradition with demons also has a strict procedure for them, and step one is always a doctor.",
  callouts: ["Doctor first.", "Your faith's clergy.", "Their texts and prayers.", "Rest and company after."],
  steps: [
    "Rule one, across traditions: check health first. Sudden personality changes, voices, or wild behavior can be medical or mental-health emergencies. Call your doctor, or call or text 988.",
    "Catholic tradition: a major exorcism may be performed only by a priest with the bishop's express permission, after an assessment that rules out medical and psychological causes. Many dioceses have a designated exorcist.",
    "Islamic tradition: protection from harmful jinn comes through reciting the Quran and prescribed remembrances, especially Ayat al-Kursi. Ask your imam.",
    "Jewish folklore: a dybbuk is a wandering, troubled human spirit that clings to the living. In 16th to 17th century Eastern Europe it was expelled by a rabbi through a religious rite. Ask a rabbi.",
    "Other faiths have their own specialists and customs. The shared rule: go to the trained professional of that tradition, not someone selling a cleanse online.",
    "Afterward, rest, eat, and keep people around. Every tradition agrees that isolation helps nobody."
  ],
  shortcut: "Doctor, then clergy. The professionals in every tradition insist on that order.",
  avoid: ["Don't pay a stranger for an online curse removal. That's the scams guide, not this one.", "Don't hold someone down or deny them food, water, or medical care for any spiritual reason. Ever."],
  sources: [USCCB, DYB, JINN],
  m: B({ head: ["anxious", "overwhelmed", "fine"], kw: ["demon", "possession", "exorcism", "jinn", "djinn", "dybbuk", "evil spirit", "possessed"] })
},
{
  id: "bumphag", grp: "bump", title: "The Old Hag (Sleep Paralysis)", short: "The weight on your chest at 3 a.m.", mins: 10, e: 1,
  voice: "Newfoundland calls her the Old Hag. Japan calls it kanashibari, \"bound in metal.\" Medicine calls it sleep paralysis. All three agree it passes.",
  callouts: ["Awake but can't move.", "A presence in the room.", "Wiggle a finger or toe.", "Breathe slow and wait."],
  steps: [
    "What it is: you wake while your body is still in dream mode. You can't move or speak, for seconds to a couple of minutes. Many people feel a presence or a weight on their chest. It's common and harmless.",
    "The lore: in Newfoundland, being \"hagged\" meant a witch was sitting on your chest. The idea of a \"night mare\" sitting on sleepers shows up across Europe; Japan, China, and Mexico have their own versions.",
    "In the moment: remind yourself what it is. Name it in your head: \"This is the Hag. She leaves in a minute.\"",
    "Wiggle one finger or one toe. Small movements often break it faster than trying to sit up.",
    "Breathe slowly. The pressure feels real but your breathing works fine.",
    "Prevent it: steady sleep times, enough sleep, less stress, and sleeping on your side. It shows up more on your back and when you're short on sleep.",
    "See a doctor if it happens often, scares you away from sleep, or comes with falling asleep suddenly during the day."
  ],
  shortcut: "Wiggle a toe and count slow breaths. The Hag never stays past the count of 60.",
  avoid: ["Don't fight to sit up. It can make the panic worse.", "Don't take on screen-heavy, late, irregular nights. The Hag loves a sleep debt."],
  sources: [SPCC, HAG, HAG2],
  m: B({ head: ["anxious", "tired", "sleep", "fine"], kw: ["sleep paralysis", "old hag", "can't move", "presence in room", "night terror", "kanashibari", "weight on chest", "3am"] })
},
{
  id: "bumpeye", grp: "bump", title: "The Evil Eye", short: "Envy, compliments, and the blue bead", mins: 5, e: 1,
  voice: "The world's most widespread curse needs no ritual. It just needs someone to admire your baby a little too hard.",
  callouts: ["Blue nazar by the door.", "Compliment, then a blessing.", "Knock on wood.", "Red string or charm."],
  steps: [
    "Know it. The evil eye is a harm believed to come from an envious or admiring look. Amulets against it date back about 5,000 years.",
    "The nazar. The blue-and-white glass eye, called nazar boncuğu in Turkish, is hung on doors, cars, babies, and animals to deflect the look. It's the protection, not the curse.",
    "The compliment rule. In many cultures, admiring something without a blessing is risky. Add one: \"mashallah,\" \"God bless,\" \"knock on wood,\" or a mock \"ptoo ptoo.\"",
    "Other wards: a red string on the wrist, a hamsa hand, and a horn-shaped charm in Southern Italy.",
    "A cracked or broken nazar means it did its job. Replace it with thanks.",
    "Modern use: don't brag in front of people who are struggling. Folklore and good manners agree."
  ],
  shortcut: "Compliment plus blessing, every time. Free protection and you sound gracious.",
  avoid: ["Don't accuse a real person of giving you the eye. Folklore has a long history of blaming neighbors, and it never ends well."],
  sources: [EYE, EYE2, EYE3],
  m: B({ who: ["alone", "family", "strangers"], kw: ["evil eye", "nazar", "jinx", "curse", "hamsa", "bad luck", "envy"] })
},
{
  id: "bumpwater", grp: "bump", title: "Water Spirits: La Llorona and the Kappa", short: "Rivers after dark, Mexico to Japan", mins: 10, e: 1,
  voice: "Two continents, one rule: stay away from the water at night. The spirits are optional; the drowning is not.",
  callouts: ["River at night: walk away.", "Weeping heard: go home.", "Kappa: bow deeply.", "Cucumber offering."],
  steps: [
    "La Llorona. The Weeping Woman wanders canals and rivers at night, crying for her children. The Handbook of Texas and Library of Congress folklorists trace versions across Mexico, the Southwest, and back to Spain.",
    "If you hear her: don't follow the crying toward the water. Every version agrees, and so does every lifeguard. Go inside.",
    "Her stories warned children away from rivers and ditches at night. It's the most effective water-safety campaign in the Southwest.",
    "The kappa. In Japanese folklore, a child-sized river creature with a beak, a shell, and a water-filled dish on its head. That water is its strength.",
    "Kappa defense: bow. A kappa is bound to politeness and will bow back, spilling the water and losing its power. Etiquette as martial art.",
    "Kappa diplomacy: they love cucumbers. That's why a cucumber roll is called kappa maki. Writing your name on a cucumber and tossing it in the river was said to keep you safe.",
    "Modern rule for both: no swimming or wandering by water after dark, never alone, and keep kids within arm's reach."
  ],
  shortcut: "Bow to everything near the river and go home before dark. Both spirits defeated.",
  avoid: ["Don't walk into moving or floodwater, ever. Turn around, don't drown.", "Don't treat La Llorona as only a joke. For many Mexican American families she's a story told with care."],
  sources: [LLOR, LLOR2, KAPPA],
  m: B({ loc: ["home", "out"], kw: ["la llorona", "weeping woman", "kappa", "river", "water spirit", "yokai", "cucumber", "ghost"] })
},
{
  id: "bumpjiang", grp: "bump", title: "Hopping Vampires (Jiangshi)", short: "Hold your breath and bring rice", mins: 10, e: 1,
  voice: "The jiangshi, literally \"stiff corpse,\" can't bend its joints, follows your breath, and has a famous weakness for counting. Plan accordingly.",
  callouts: ["Talisman on the forehead.", "Sticky rice scattered.", "Mirror by the door.", "Hold your breath."],
  steps: [
    "Know it. In Chinese folklore, the jiangshi is a reanimated corpse stiff with rigor mortis. It hops with arms outstretched and drains the life force, qi, of the living.",
    "It tracks you by breath. Hold your breath and, folklore says, it can't find you. Practice now; it's harder in the moment.",
    "Sticky rice. Scatter glutinous rice, said to repel it and to help draw out its harm. Like European vampires, some versions say it must stop to count the grains.",
    "Mirrors. It's said to fear its own reflection. A mirror by the door is a classic.",
    "Peach-wood swords, rooster crows, and Taoist priests' yellow paper talismans, stuck on its forehead, all show up in the lore.",
    "Most people meet the jiangshi through 1980s Hong Kong horror comedies. The films are a great way to study it from the couch."
  ],
  shortcut: "Rice on the doorstep and hold your breath. A full defense in one snack.",
  avoid: ["Don't hold your breath until you're dizzy. Folklore didn't account for MS or a cane on a dark street.", "Don't use cooked rice outdoors. It's for the jiangshi, not the raccoons."],
  sources: [JIANG, JIANG2, JIANG3],
  m: B({ kw: ["jiangshi", "hopping vampire", "chinese vampire", "stiff corpse", "sticky rice", "talisman"] })
},
{
  id: "bumplights", grp: "bump", title: "Lights and Lurkers: Wisps and Chupacabras", short: "Swamp lights and the goat-sucker", mins: 10, e: 1,
  voice: "Some night visitors have been solved by science and still won't stop showing up. Respect them anyway.",
  callouts: ["Light over the marsh: don't follow.", "Stay on the trail.", "Hairless canine: keep away.", "Call wildlife officials."],
  steps: [
    "Will-o'-the-wisp. Floating lights over bogs and marshes, called corpse candles or Jack-o'-lantern, were said to lead travelers off the path, sometimes to their doom.",
    "The science: burning swamp gas from rotting plants. A recent chemistry study suggests tiny electrical sparks between methane bubbles may ignite it.",
    "The rule hasn't changed: don't follow a light off the trail at night, especially over wet ground. Folklore and park rangers agree.",
    "The chupacabra, \"goat-sucker.\" Grey, hairless, ridge-backed, blamed for dead livestock in Puerto Rico, Mexico, and Texas since the 1990s.",
    "The science: Texas A&M AgriLife and Texas Parks and Wildlife say examined \"chupacabras\" have been coyotes or foxes with severe mange, a mite disease.",
    "So keep away. A sick wild animal is a real danger. Keep pets in, never touch it, and call animal control or your state wildlife agency.",
    "Chickens or goats missing? Secure the coop and pen at night. Coyotes are the most likely suspects, mange or not."
  ],
  shortcut: "Strange light: stay on the trail. Strange dog: stay inside and call it in.",
  avoid: ["Don't approach, feed, or corner a mangy animal. Mange can spread to pets.", "Don't follow lights over a marsh. Wet ground at night is the real monster."],
  sources: [WISP, WISP2, CHUPA, CHUPA2],
  m: B({ loc: ["home", "out"], kw: ["will o the wisp", "swamp lights", "ghost lights", "chupacabra", "goat sucker", "monster", "mange", "coyote"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
