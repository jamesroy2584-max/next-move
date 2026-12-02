/* Next Move field guides, part 25 (v189): the money workout. grp "money". Pairs with the Money workout card in the Money tab
   and the Money workout check-ins in Daily routines. Education, not financial advice. Rules of thumb, not rules. */
(() => {
const LIM27 = ["IRS: 2027 limits, 401(k) $25,500, IRA stays $7,500", "https://www.irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500"];
const HSA27 = ["IRS Rev. Proc. 2026-24: 2027 HSA limits ($4,500 self-only, $9,000 family, PDF)", "https://www.irs.gov/pub/irs-drop/rp-26-24.pdf"];
const SPIRA = ["IRS: Retirement plans FAQs regarding IRAs (spousal IRA on a joint return)", "https://www.irs.gov/retirement-plans/retirement-plans-faqs-regarding-iras"];
const P590 = ["IRS Publication 590-A: Contributions to IRAs", "https://www.irs.gov/publications/p590a"];
const FEES = ["Investor.gov (SEC): Understanding fees", "https://www.investor.gov/introduction-investing/getting-started/understanding-fees"];
const IDX = ["Investor.gov (SEC): Investor bulletin on index funds", "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-26"];
const CI = ["Investor.gov (SEC): Compound interest calculator", "https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator"];
const ACR = ["FTC: Free credit reports", "https://consumer.ftc.gov/articles/free-credit-reports"];
const OKC = ["Oklahoma State University Extension: Couples and money, let's talk about it", "https://extension.okstate.edu/fact-sheets/couples-and-money-lets-talk-about-it.html"];
const WIC = ["Utah State University Extension: Working on finances together without arguing", "https://extension.usu.edu/relationships/faq/working-together-on-finances-without-arguing"];
const PSU = ["Penn State Extension: Love and money", "https://extension.psu.edu/love-and-money-how-can-money-bring-us-closer"];
const SSDI = ["Social Security Red Book: SSDI and SSI overview (other income and resources don't affect SSDI)", "https://www.ssa.gov/redbook/eng/overview-disability.htm"];
const SSIR = ["Social Security: SSI resources ($2,000 individual, $3,000 couple)", "https://www.ssa.gov/ssi/text-resources-ussi.htm"];
const ABLE = ["Social Security: Spotlight on ABLE accounts (PDF)", "https://www.ssa.gov/pubs/EN-05-10029.pdf"];
const SGA = ["Social Security: Substantial gainful activity amounts", "https://www.ssa.gov/OACT/COLA/sga.html"];
const COLA27 = ["Social Security: 2027 cost-of-living fact sheet", "https://www.ssa.gov/news/en/cola/factsheets/2027.html"];
const WIPA = ["Social Security: Free benefits counseling (WIPA)", "https://www.ssa.gov/work/WIPA.html"];
const MSP = ["Medicare.gov: Medicare Savings Programs", "https://www.medicare.gov/medicare-savings-programs"];
const XHM = ["Medicare.gov: Help with drug costs (Extra Help limits)", "https://www.medicare.gov/basics/costs/help/drug-costs"];
const NOTE = "Education, not financial advice. Rules of thumb, not rules.";
const M = (o) => ({ head: ["anxious", "overwhelmed", "fine", "bored"], loc: ["home"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "money", "finances", "savings", "wealth", "net worth", "money workout"])] });
window.GUIDES.push(
{
  id: "monrich", grp: "money", title: "Getting Richer: The Long Game", short: "Net worth, savings rate, and the order to fill accounts", mins: 10, e: 1,
  voice: "Rich is mostly boring on purpose.",
  callouts: ["Know your net worth.", "Save a rate, not a leftover.", "Fill accounts in order.", "Low fees, then leave it alone."],
  steps: [
    "Net worth is what you own minus what you owe. It's the scoreboard. Paying down a card and adding to savings both move it up.",
    "Savings rate is the second number: what goes toward the future each month (savings, retirement, extra on debt) divided by income. 10% is a solid start, 15% for retirement is a common long-run target.",
    "Finish the ladder first: bills covered, starter cushion, costly debt gone, 3-month cushion. The Money tab tracks your rung.",
    "Then fill accounts in this order. 1: the full match at work, if there is one. It's part of the pay.",
    "2: an HSA, only if the health plan is HSA-eligible. 2027 limits are $4,500 self-only and $9,000 family. Money goes in pre-tax and comes out tax-free for medical costs.",
    "3: an IRA for each spouse. Up to $7,500 each in 2027, plus $1,100 at 50 or older. A spouse with little or no paycheck can still have one when you file jointly, using the working spouse's pay. Disability benefits don't count as pay for this.",
    "4: raise workplace saving 1% at a time toward 15%. Do it at each raise and you never feel it.",
    "5: then other goals, extra on the mortgage, or a regular brokerage account.",
    "Inside the accounts: a low-fee broad index fund or a target-date fund. Fees compound against you the same way returns compound for you.",
    "Check in on a schedule, not on the news: a weekly money minute, a monthly money date, raise the rate each quarter, a yearly check in January. Turn them on from the Money workout card.",
    NOTE
  ],
  shortcut: "Track net worth monthly. Save a rate. Match, HSA, IRA, 15%. Cheap index funds. Don't touch it.",
  avoid: ["Don't invest money you'll need in the next 5 years. That's what the cushion is for.", "Don't chase hot tips, crypto pumps, or anything promising guaranteed high returns.", "Don't check balances daily. Monthly is plenty and much calmer.", "Don't cash out a 401(k) when changing jobs. Roll it over instead."],
  sources: [LIM27, HSA27, SPIRA, IDX, FEES, CI],
  bud: ["Start a money date", "date"],
  m: M({ kw: ["rich", "richer", "get rich", "build wealth", "wealth building", "long game", "401k", "ira", "spousal ira", "hsa", "index fund", "savings rate", "retire", "retirement"] })
},
{
  id: "mondate", grp: "money", title: "The Monthly Money Date", short: "30 minutes, one phone, five questions, one step", mins: 30, e: 2,
  voice: "Same team. The budget is the opponent, not each other.",
  callouts: ["Pick a calm time.", "Numbers first.", "Five questions.", "One step, then something nice."],
  steps: [
    "Pick a regular time when neither of you is fried, like the first Sunday evening of the month. Not right after a bill shows up.",
    "Weekly, there's a money minute: update the balance, look at safe to spend, mark what's paid. Five minutes. Just looking counts.",
    "Monthly, open Money and tap Money date. Update the bank balance first.",
    "List what you own besides cash: retirement accounts, investments, home equity if you own. Skip cars and stuff.",
    "List what you owe: the balance left and the rate, not the monthly payment.",
    "Type what went toward the future this month. The app saves a snapshot with your net worth and savings rate.",
    "Talk through the five questions: what went well, what surprised you, is the cushion where you want it, one bill to lower, one fun thing you're saving for.",
    "Pick one step for the month. One. Write it in the box. It shows on the Money card until next time.",
    "Then do something nice together. The money date should end better than it started.",
    "Every few months the date includes Raise the rate: up automatic saving 1%, drop a subscription, check fund fees. Once a year: free credit reports, insurance shopping, beneficiaries, IRA plans.",
    NOTE
  ],
  shortcut: "Balance, own, owe, saved. Five questions. One step. Something nice after.",
  avoid: ["Don't relitigate old purchases. Look forward.", "Don't do it hungry, in pain, or at 11 pm.", "Don't skip the fun part. People quit plans that feel like punishment.", "Don't aim for perfect numbers. Rough is fine; the trend is what matters."],
  sources: [OKC, WIC, PSU, ACR],
  bud: ["Start a money date", "date"],
  m: M({ who: ["family"], kw: ["money date", "money talk", "couple", "couples", "spouse", "partner", "marriage", "together", "check in", "monthly review", "weekly review", "money minute"] })
},
{
  id: "monbenefits", grp: "money", title: "Saving on Disability Benefits", short: "SSDI doesn't count savings. SSI and some help programs do", mins: 8, e: 1,
  voice: "Know which program you're on before you worry.",
  callouts: ["SSDI: savings don't count.", "SSI: $2,000 limit.", "Help programs have limits.", "Call free counseling first."],
  steps: [
    "SSDI is based on your work record. Social Security says other unearned income and resources don't affect the SSDI payment. Savings, retirement accounts, and a spouse's pay are fine.",
    "Work is different. Earnings over the monthly limit (2027: $1,770, or $2,950 if blind) can affect SSDI. Trial work months start at $1,270. Ask before taking a job or gig.",
    "SSI is needs-based and counts savings. The limit is $2,000 for one person and $3,000 for a couple. A spouse's income and savings can count too.",
    "An ABLE account can hold savings that SSI ignores up to $100,000. You qualify if your disability began before 46 (from 2026) and you get SSI or SSDI, or have a qualifying diagnosis.",
    "Medicare help programs have their own limits. Medicare Savings Programs, which pay Part B premiums, are about $9,950 for one and $14,910 for a couple in 2026. Extra Help for drugs is about $18,090 and $36,100. Retirement accounts may count, so check before you lean on these.",
    "SSDI brings Medicare after 24 months. If money is tight then, those programs are worth checking, and that's when savings limits start to matter.",
    "Medicaid limits vary by state and program. Ask the state agency.",
    "Free help: WIPA benefits counseling through the Ticket to Work Help Line, 1-866-968-7842 (TTY 1-866-833-2967). They work through your exact situation.",
    "Report changes Social Security asks about, on time. Late reports cause overpayments that get clawed back.",
    NOTE
  ],
  shortcut: "SSDI only: save freely. SSI or Medicare help programs: check the limits, use an ABLE account, call WIPA.",
  avoid: ["Don't hide money or put it in someone else's name. That can count anyway and causes bigger trouble.", "Don't assume SSI rules apply to SSDI. They're different programs.", "Don't turn down a spouse's raise or retirement match over benefits worries. SSDI doesn't count their pay.", "Don't take on work without checking the earnings limit first."],
  sources: [SSDI, SSIR, ABLE, SGA, COLA27, WIPA, MSP, XHM],
  bud: ["See my next money step", "open"],
  m: M({ head: ["anxious", "overwhelmed", "fine"], kw: ["ssdi", "ssi", "disability", "disability benefits", "asset limit", "resource limit", "able account", "medicaid", "medicare savings program", "extra help", "wipa", "work incentives", "sga"] })
}
);
window.GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
})();
