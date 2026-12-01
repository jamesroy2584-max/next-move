/* Next Move field guides, part 6: thinking tools. */
(() => {
const APO = ["Plato, Apology (trans. Jowett)", "https://standardebooks.org/ebooks/plato/dialogues/benjamin-jowett/text/apology"];
const ENC = ["Epictetus, Enchiridion 5", "https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0236:text=enc:chapter=5"];
const MED = ["Marcus Aurelius, Meditations Book 8 (trans. Long)", "https://standardebooks.org/ebooks/marcus-aurelius/meditations/george-long/text/book-8"];
const SEN = ["Seneca, Letter 13 (trans. Gummere)", "https://standardebooks.org/ebooks/seneca/moral-letters-to-lucilius/richard-m-gummere/text/letter-13"];
const CAM = ["Stanford Encyclopedia of Philosophy: Albert Camus", "https://plato.stanford.edu/entries/camus/"];
const L988 = ["988 Suicide & Crisis Lifeline", "https://988lifeline.org/"];
window.GUIDES.push(
{
  id: "socguide", grp: "life", title: "Test a Thought with Pocket Socrates", short: "A thought keeps looping, or a claim smells off", mins: 10, e: 1,
  voice: "Your brain says it like it's a fact. Make it show its work.",
  callouts: ["Write the claim in one sentence.", "Rate how sure you are, before.", "Answer the questions, one at a time.", "Rate it again, then save it."],
  steps: [
    "Open it: Guides tab, tap the Pocket Socrates card. Or use the button at the top of this guide.",
    "Write the claim in one sentence, the way your head says it. \"I always mess things up.\" \"This diet works for everyone.\"",
    "Pick what it's about. Me is for thoughts about yourself. The world is for news, health claims, ads, and things people told you.",
    "Pick how deep. Quick is 3 questions, for tired days. Full is up to 13, for when you have the energy.",
    "Pick lenses, or tap All of them. Socrates always comes along. The app picks good ones for Me or The world if you skip this.",
    "Lenses in one line each. Socrates: what do the words mean? Epictetus: the event, or my judgment of it? Marcus Aurelius: what is it, plain? Seneca: real, or imagined? Diogenes: who benefits? Camus: does it promise too much certainty? Occam: is there a simpler answer? Hume: am I jumping from is to ought?",
    "Slide how sure you are, before. Gut number. Don't think hard.",
    "Answer each question in a few words. Skipping is fine. Tap Read aloud if reading is hard today.",
    "Slide how sure you are, after. Going down is fine. Staying put is fine too. You checked.",
    "Save to journal. For a claim about the world, tap Ask Perplexity to check the facts. That needs signal.",
    "Look at the journal now and then. If the same claim keeps coming back, that's a pattern worth noticing."
  ],
  shortcut: "Mind looping at 2 a.m.? Quick, Me, and three short answers. About two minutes, and you can go back to bed with a smaller thought.",
  avoid: ["Don't use it to win an argument with someone else. It's for testing your own beliefs.", "Don't expect it to fact-check offline. It asks the questions. Ask Perplexity checks the facts.", "Not for a crisis. If thoughts turn to hurting yourself, call or text 988."],
  sources: [APO, ENC, MED, SEN, CAM, L988],
  m: { head: ["anxious", "overwhelmed", "scattered", "fine"], loc: ["home", "work", "school", "car", "waiting", "out", "bed"], kw: ["socrates", "pocket socrates", "claim", "logic", "argument", "stoic", "stoicism", "philosophy", "think", "thought", "belief", "true", "fact check", "rumination", "looping", "overthinking", "reason"] }
}
);
})();
