/* Next Move field guides, part 14: Money. grp "money". Budgeting, cushions, debt, bills, benefits, traps, investing, retirement, taxes.
   Guides with a `bud` field get a button that opens the matching tool in the Money tab: [label, action]. Rules of thumb here match the
   suggestions in budget.js (bRec), so the guide and the tool never disagree. Education, not financial advice. */
(() => {
const EF = ["CFPB: An essential guide to building an emergency fund", "https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/"];
const EF500 = ["CFPB: Building your savings? Start with small goals ($500 first, PDF)", "https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_savings_booklet_cobrand.pdf"];
const FDIC = ["FDIC: Understanding deposit insurance", "https://www.fdic.gov/resources/deposit-insurance/understanding-deposit-insurance"];
const B503 = ["Iowa State University Extension: Budget smarter, live better (the 50/30/20 rule)", "https://blogs.extension.iastate.edu/wellness/2026/10/20/budget-smarter-live-better/"];
const B503C = ["CFPB: Analyzing budgets with the 50-30-20 rule", "https://www.consumerfinance.gov/consumer-tools/educator-tools/youth-financial-education/teach/activities/analyzing-budgets/"];
const DEBT = ["CFPB: How to reduce your debt (highest rate vs. smallest balance)", "https://www.consumerfinance.gov/archive/blog/how-reduce-your-debt/"];
const DAP = ["CFPB: Debt action plan worksheet (PDF)", "https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_debt-action-plan_tool_2018-11.pdf"];
const COLL = ["CFPB: Debt collection, know your rights", "https://www.consumerfinance.gov/consumer-tools/debt-collection/"];
const PAY = ["CFPB: What is a payday loan? (about 400% APR)", "https://www.consumerfinance.gov/ask-cfpb/what-is-a-payday-loan-en-1567/"];
const PAY2 = ["CFPB: Should I get a payday loan if I need money now?", "https://www.consumerfinance.gov/ask-cfpb/should-i-get-a-payday-loan-if-i-need-money-now-en-1583/"];
const TITLE = ["CFPB: What is a car title loan?", "https://www.consumerfinance.gov/ask-cfpb/what-is-a-car-title-loan-en-831/"];
const BNPL = ["CFPB: What is a buy now, pay later loan?", "https://www.consumerfinance.gov/ask-cfpb/what-is-a-buy-now-pay-later-bnpl-loan-en-2119/"];
const BNPLF = ["CFPB: Do buy now, pay later loans have fees?", "https://www.consumerfinance.gov/ask-cfpb/do-buy-now-pay-later-bnpl-loans-have-fees-en-2118/"];
const SUBS = ["FTC: Getting out of free trials, auto-renewals, and subscriptions", "https://consumer.ftc.gov/articles/getting-and-out-free-trials-auto-renewals-and-negative-option-subscriptions"];
const LIFE = ["FCC: Lifeline discount on phone or internet", "https://www.fcc.gov/lifeline-consumers"];
const CEAP = ["HHS: LIHEAP energy bill help", "https://www.acf.hhs.gov/ocs/low-income-home-energy-assistance-program-liheap"];
const HELP = ["211: Local help for bills, food, and housing", "https://211.org/"];
const YTB = ["USA.gov: Find government benefits", "https://www.usa.gov/benefits"];
const XH = ["Social Security: Apply for Medicare Part D Extra Help", "https://www.ssa.gov/medicare/part-d-extra-help"];
const XHM = ["Medicare.gov: Help with drug costs (2026 limits)", "https://www.medicare.gov/basics/costs/help/drug-costs"];
const IDX = ["Investor.gov (SEC): Investor bulletin on index funds", "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-26"];
const FEES = ["Investor.gov (SEC): Understanding fees", "https://www.investor.gov/introduction-investing/getting-started/understanding-fees"];
const ALLOC = ["Investor.gov (SEC): Asset allocation and diversification", "https://www.investor.gov/introduction-investing/getting-started/asset-allocation"];
const CI = ["Investor.gov (SEC): Compound interest calculator", "https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator"];
const SMALL = ["Investor.gov (SEC): Small savings add up to big money", "https://www.investor.gov/introduction-investing/investing-basics/save-and-invest/small-savings-add-big-money"];
const LIM26 = ["IRS: 2026 limits, 401(k) $24,500, IRA $7,500", "https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500"];
const LIM27 = ["IRS: 2027 limits, 401(k) $25,500, IRA stays $7,500", "https://www.irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500"];
const IRA = ["IRS: Individual retirement arrangements (IRAs)", "https://www.irs.gov/retirement-plans/individual-retirement-arrangements-iras"];
const SSAGE = ["Social Security: Starting retirement benefits early (up to 30% less at 62)", "https://www.ssa.gov/benefits/retirement/planner/agereduction.html"];
const CLAIM = ["CFPB: Planning your Social Security claiming age", "https://www.consumerfinance.gov/consumer-tools/retirement/before-you-claim/"];
const SSRET = ["Social Security: Retirement benefits booklet, 2026 (PDF)", "https://www.ssa.gov/pubs/EN-05-10035.pdf"];
const FREE = ["IRS: File your taxes for free", "https://www.irs.gov/file-your-taxes-for-free"];
const VITA = ["IRS: Free tax prep (VITA/TCE) for qualifying taxpayers", "https://www.irs.gov/individuals/free-tax-return-preparation-for-qualifying-taxpayers"];
const EITC = ["IRS: Earned Income Tax Credit", "https://www.irs.gov/credits-deductions/individuals/earned-income-tax-credit-eitc"];
const CTAX = ["CFPB: Guide to filing your taxes in 2026", "https://www.consumerfinance.gov/consumer-tools/guide-to-filing-your-taxes/"];
const OKC = ["Oklahoma State University Extension: Couples and money, let's talk about it", "https://extension.okstate.edu/fact-sheets/couples-and-money-lets-talk-about-it.html"];
const WIC = ["Utah State University Extension: Working on finances together without arguing", "https://extension.usu.edu/relationships/faq/working-together-on-finances-without-arguing"];
const PSU = ["Penn State Extension: Love and money", "https://extension.psu.edu/love-and-money-how-can-money-bring-us-closer"];
const BANK = ["CFPB: Bank accounts and services", "https://www.consumerfinance.gov/consumer-tools/bank-accounts/"];

const NOTE = "Education, not financial advice. Rules of thumb, not rules.";
const M = (o) => ({ head: ["anxious", "overwhelmed", "fine"], loc: ["home"], who: ["alone", "family"], ...o, kw: [...new Set([...(o.kw || []), "money", "finances", "budget", "bills", "broke", "savings"])] });

window.GUIDES = window.GUIDES || [];
window.GUIDES.push(
{
  id: "monstart", grp: "money", title: "Money: Start Here", short: "The order to do things in, one rung at a time", mins: 5, e: 1,
  voice: "Most money advice argues about the order. Here's one order that holds up, and the Money tab follows it.",
  callouts: ["Bills covered first.", "A small cushion.", "Knock out costly debt.", "Full cushion, then the long game."],
  steps: [
    "Rung 1: Bills covered. Housing, utilities, food, medicine, transportation, minimum debt payments. If income doesn't cover these, nothing else matters yet. See Lower Your Bills and Benefits You Might Be Missing.",
    "Rung 2: Starter cushion. Save $500, then up to $1,000 or one month of bills, whichever is smaller. That covers the common surprises without borrowing.",
    "Rung 3: Costly debt. Anything over about 10% interest, like credit cards, gets extra money. Keep paying the minimums on the rest. If a job offers a retirement match, get the full match now too. Skipping it turns down part of your pay.",
    "Rung 4: Full cushion. Build up to 3 months of bills. Six if income is shaky or health is unpredictable.",
    "Rung 5: The long game. Retirement savings, investing, then other goals like a new mower, a trip, or a newer car.",
    "Along the way: fun money. A plan with zero fun gets abandoned. A small, guilt-free amount keeps the rest on track.",
    "The Money tab shows your current rung under \"Your next money step.\" " + NOTE
  ],
  shortcut: "Find your rung. Do only that rung. Ignore the rest until it's done.",
  avoid: ["Don't invest money you'll need in the next 5 years.", "Don't skip the cushion to pay debt faster. One surprise bill puts it right back on the card.", "Don't compare your rung to anyone else's."],
  sources: [EF, EF500, DEBT, B503],
  bud: ["See my next money step", "open"],
  m: M({ head: ["anxious", "overwhelmed", "fine", "bored"], kw: ["start", "where do i start", "money plan", "financial plan", "priorities", "order", "what first", "money ladder", "get my finances together"] })
},
{
  id: "moncushion", grp: "money", title: "Build an Emergency Cushion", short: "$500 first, then one month, then three", mins: 5, e: 1,
  voice: "An emergency fund is boring until the transmission goes. Then it's the best money you ever saved.",
  callouts: ["A separate savings spot.", "Transfer on payday.", "Start with $500.", "For real emergencies, like a car repair."],
  steps: [
    "Pick a first target: $500. CFPB uses that as a starting goal, since it covers many car repairs and copays.",
    "Next target: $1,000 or one month of bills, whichever is smaller. Then 3 months of bills. Six if your income or health is unpredictable.",
    "Keep it in a separate savings account at a bank or credit union, insured by FDIC or NCUA. Separate means you won't spend it by accident. Insured means it's safe.",
    "Make it automatic. Set a transfer for payday, even $10 or $25. Habit first, amount later.",
    "Feed it windfalls: tax refunds, rebates, birthday cash, the last payment of an installment plan you just finished.",
    "What counts as an emergency: car repair, medical bills, urgent home repair, lost income. Not a sale.",
    "Used it? Good, that's its job. Refill it before going back to other goals.",
    "In Money: tap \"Add my emergency cushion.\" It suggests a target and a monthly amount from your real bills. " + NOTE
  ],
  shortcut: "Automatic transfer on payday into a separate account. Then forget about it.",
  avoid: ["Don't keep it in investments that can drop right when you need it.", "Don't wait for a big amount to start. $10 counts.", "Don't feel guilty using it for a real emergency."],
  sources: [EF, EF500, FDIC],
  bud: ["Add my emergency cushion", "cushion"],
  m: M({ kw: ["emergency fund", "emergency savings", "cushion", "rainy day", "save money", "savings account", "nest egg", "safety net", "unexpected expense"] })
},
{
  id: "montreat", grp: "money", title: "Fun Money Without Guilt", short: "A small allowance beats a strict diet", mins: 4, e: 1,
  voice: "A budget with no fun in it is a crash diet. You'll quit by Thursday. Plan the fun and it stops being a problem.",
  callouts: ["A set amount.", "Wishlist, then wait.", "Spend it guilt-free.", "Unused? Roll it to a goal."],
  steps: [
    "Pick an amount the plan can afford. The Money tab suggests one from what's left after bills, so you don't have to guess.",
    "Rough guide: the 50/30/20 rule puts up to 30% of take-home pay toward wants. On a tight budget that's unrealistic, so start smaller. A real number you stick to beats a big one you don't.",
    "Pick a rhythm: a daily treat, a weekly slush fund, or a monthly fun budget. Weekly is easiest to track for most people.",
    "Inside the amount, no guilt and no justifying. That's the deal.",
    "Bigger wants go on a wishlist. Wait 48 hours, or a week for anything over $100. If you still want it, save for it as a goal.",
    "Impulse-prone brain? Delete saved cards from shopping apps and turn off sale notifications. Every bit of friction helps.",
    "Money left at the end of the week? Move it to a goal, or let it roll over. Either way it's a win.",
    "In Money: \"Use suggested amount\" fills in a treat allowance that fits. " + NOTE
  ],
  shortcut: "One weekly fun number. Spend it freely, and wait 48 hours on anything else.",
  avoid: ["Don't set fun money to zero. You'll blow the budget in one bad week instead.", "Don't use a card for fun money if you carry a balance.", "Don't count buy now, pay later as \"not spending yet.\""],
  sources: [B503, B503C, BNPL],
  bud: ["Use suggested fun money", "treat"],
  m: M({ head: ["anxious", "bored", "fine"], kw: ["fun money", "treat", "allowance", "slush", "impulse", "impulse buying", "spending", "shopping", "guilt", "wants", "splurge"] })
},
{
  id: "monlumpy", grp: "money", title: "Yearly Bills Without the Ambush", short: "Save a little each month for the big ones", mins: 4, e: 1,
  voice: "Car registration isn't an emergency. It shows up every year on the same date. It only feels like an ambush.",
  callouts: ["List the once-a-year bills.", "Divide by 12.", "Set it aside each payday.", "Pay it in full when it comes."],
  steps: [
    "List what doesn't come monthly: car registration and inspection, insurance paid every 6 or 12 months, property tax, memberships, holidays and birthdays, vet checkups.",
    "Add them up and divide by 12. That's what to set aside every month.",
    "Add each one in Money as a bill with Yearly or Every 3 months, so the forecast sees it coming.",
    "Set the monthly amount aside as a savings goal named \"Yearly bills.\" Money tagged for it stops looking spendable.",
    "When the bill comes, pay it from that goal. No scramble, no card.",
    "Bonus: many insurers charge less if you pay 6 or 12 months at once. This is how you afford the cheaper option.",
    "In Money: \"Set aside for yearly bills\" adds the goal and works out the monthly amount from your yearly and quarterly bills. " + NOTE
  ],
  shortcut: "Total the yearly bills, divide by 12, and set that aside each month.",
  avoid: ["Don't forget holidays. They come every year too.", "Don't raid this money for fun. It's already spoken for."],
  sources: [B503, EF],
  bud: ["Set aside for yearly bills", "lumpy"],
  m: M({ kw: ["yearly bills", "annual bills", "registration", "car registration", "insurance premium", "property tax", "irregular expenses", "sinking fund", "christmas money", "holiday budget"] })
},
{
  id: "mondebt", grp: "money", title: "Pay Down Debt, One at a Time", short: "Minimums on all, extra on one", mins: 5, e: 2,
  voice: "Spreading extra money across every debt feels fair. Piling it on one is faster.",
  callouts: ["List every debt.", "Minimums on all.", "Extra on one target.", "Roll it forward."],
  steps: [
    "List every debt: who, balance, interest rate (APR), minimum payment. The statement or app has all four.",
    "Pay every minimum, every month. Missing one costs fees and hurts your credit.",
    "Pick one target for the extra money. Highest rate first saves the most money. Smallest balance first gets quick wins. Either one works if you stick with it.",
    "ADHD tip: if motivation is the problem, go smallest first. A debt disappearing is fuel.",
    "When the target is paid off, add its whole payment to the next one. The payment snowballs.",
    "Call and ask for a lower rate. Say: \"I've been a customer for [X] years. Can you lower my APR?\" It works more often than you'd think.",
    "Debt collector calling? You have rights, like asking them to verify the debt in writing. See the CFPB page in Sources.",
    "In Money: add each debt payment as a bill with the kind set to Debt. Next money step will point at them once your starter cushion is done. " + NOTE
  ],
  shortcut: "Minimums on everything. Every extra dollar to one debt. Repeat.",
  avoid: ["Don't stop the minimums on the others.", "Don't close paid-off cards right away. It can lower your score.", "Don't pay a company to \"settle\" debt before talking to a nonprofit credit counselor."],
  sources: [DEBT, DAP, COLL],
  bud: ["Add a debt payment", "debt"],
  m: M({ head: ["anxious", "overwhelmed"], kw: ["debt", "credit card", "credit card debt", "pay off", "loans", "owe", "minimum payment", "interest", "apr", "collector", "debt collector", "snowball", "avalanche"] })
},
{
  id: "moncut", grp: "money", title: "Lower Your Bills", short: "Ten phone calls worth real money", mins: 30, e: 2,
  voice: "The quickest raise you'll ever get is a phone call to a company that would rather keep you than lose you.",
  callouts: ["Pull 3 months of statements.", "Circle what repeats.", "Call and ask.", "Cut what you don't use."],
  steps: [
    "Pull 3 months of bank and card statements. Circle every charge that repeats.",
    "Subscriptions first. Cancel anything you forgot you had. The FTC says canceling has to be simple, and you can dispute charges that keep coming after you cancel.",
    "Phone and internet: call and say \"I'm thinking of switching. What's the best rate you can give me?\" Ask about cheaper plans and low-income discounts.",
    "Lifeline takes up to $9.25 a month off phone or internet if you're on SNAP, SSI, Medicaid, or have low income.",
    "Insurance: get two other quotes once a year. Ask about raising the deductible, but only if your cushion can cover it.",
    "Electric and gas: ask about budget billing so seasonal bills don't spike. Some areas let you shop electric plans. Bill help: LIHEAP, through 211.",
    "Medical and prescriptions: ask about generics, 90-day supplies, and the hospital's financial assistance policy.",
    "Each win: update the bill amount in Money and watch \"Left over each month\" go up. " + NOTE
  ],
  shortcut: "Statements, circle the repeats, one call a day until they're all done.",
  avoid: ["Don't cancel insurance to save money. One bad day costs more than years of premiums.", "Don't accept the first \"no.\" Ask for retention or loyalty.", "Don't do all the calls in one day. One a day is plenty."],
  sources: [SUBS, LIFE, CEAP],
  bud: ["Open my bills", "open"],
  m: M({ head: ["anxious", "overwhelmed", "fine"], kw: ["lower bills", "cut costs", "save money", "subscriptions", "cancel", "phone bill", "internet bill", "electric bill", "insurance", "negotiate", "too expensive", "can't afford"] })
},
{
  id: "monhelp", grp: "money", title: "Benefits You Might Be Missing", short: "Help you already qualify for", mins: 30, e: 2,
  voice: "These programs exist and are funded. Not using them doesn't save anyone money. It just leaves it on the table.",
  callouts: ["One state site.", "Utility help.", "Phone discount.", "Property tax break."],
  steps: [
    "Food and health: SNAP and Medicaid are run by your state. USA.gov's benefits finder points you to the right site, or call 211.",
    "Utilities: LIHEAP helps with heating and cooling bills, and sometimes repairs. Call 211 to find your local office.",
    "Phone or internet: Lifeline gives up to $9.25 a month off. If you get SNAP, SSI, or Medicaid, you likely qualify automatically.",
    "On Medicare? Extra Help lowers drug plan costs. For 2026 the limits are about $23,940 income for one person or $32,460 for a couple, with resource limits too. Apply through Social Security.",
    "Homeowners: most states have property tax breaks for people 65 and older or with disabilities, like extra exemptions or freezes. Ask your county assessor or appraisal office what you qualify for. Some let you file late.",
    "Disability: if health keeps you from working, look into Social Security disability. A disability attorney usually gets paid only if you win.",
    "Taxes: free filing, and credits like the EITC. See Taxes: File Free.",
    "Got approved? Add it in Money as income, or lower the bill it pays for. " + NOTE
  ],
  shortcut: "Call 211. One call can point you to food, utility, and housing help near you.",
  avoid: ["Don't pay anyone to apply for benefits for you. Applying is free.", "Don't assume you make too much. Check, since limits differ by program.", "Don't give your Social Security number to anyone who calls you first."],
  sources: [YTB, HELP, CEAP, LIFE, XH, XHM],
  bud: ["Add income", "inc"],
  m: M({ head: ["anxious", "overwhelmed"], kw: ["benefits", "assistance", "help paying", "snap", "food stamps", "medicaid", "lifeline", "utility help", "energy assistance", "extra help", "medicare", "property tax", "homestead", "exemption", "disability", "ssdi", "211", "can't pay"] })
},
{
  id: "montrap", grp: "money", title: "Payday Loans and Other Traps", short: "Fast cash that costs a fortune", mins: 4, e: 1,
  voice: "A payday loan looks like $15. It works out to almost 400% a year, and it's built so you come back.",
  callouts: ["Check the APR.", "Payday and title loans.", "Pay-later pileups.", "Better options."],
  steps: [
    "Always look at the APR, the yearly cost. A typical payday loan charges $15 per $100 for two weeks. That's almost 400% a year. Credit cards run about 12 to 30%.",
    "Payday loans are due in full on your next payday. Most people can't, so they roll it over and pay the fee again. That's the trap.",
    "Car title loans put your car on the line. Miss payments and they can take it. That's how you lose the ride to work and appointments.",
    "Buy now, pay later: often no interest, but there are late fees. Several at once add up fast, and returns can get messy. Count each one as a bill.",
    "Better options first: call the company and ask for a payment plan or due-date change. Ask a credit union about a small-dollar loan. Call 211 for local help. Use your cushion if you have one.",
    "Already stuck? Ask the lender about an extended payment plan, and file a complaint with the CFPB or your state attorney general if something seems wrong.",
    "In Money: \"Can I afford it?\" shows whether a purchase breaks your forecast before you borrow. " + NOTE
  ],
  shortcut: "Ask for a payment plan first. It's free, and companies say yes more often than you'd expect.",
  avoid: ["Don't roll a payday loan over. That's where the cost explodes.", "Don't hand over your car title for cash.", "Don't stack several pay-later plans at once."],
  sources: [PAY, PAY2, TITLE, BNPL, BNPLF],
  bud: ["Can I afford it?", "what"],
  m: M({ head: ["anxious", "overwhelmed"], kw: ["payday loan", "title loan", "cash advance", "quick cash", "need money now", "short on rent", "buy now pay later", "pay later", "installment", "loan", "borrow"] })
},
{
  id: "moninvest", grp: "money", title: "Investing Basics", short: "Low fees, wide spread, long time", mins: 5, e: 2,
  voice: "Boring investing is the good kind. Low fees, own a lot of everything, and leave it alone for years.",
  callouts: ["Cushion first.", "One fund, many companies.", "Low fees.", "Time does the work."],
  steps: [
    "Get your footing first: bills covered, cushion started, no credit card balances. Investing while carrying 25% card debt goes backwards.",
    "Only invest money you won't need for at least 5 years. Markets drop, sometimes a lot, and you don't want to be forced to sell.",
    "Index funds track a whole market instead of picking winners. The SEC notes they usually cost less, and costs come straight out of your returns.",
    "Check the expense ratio, the fund's yearly fee. Two funds can hold the same things, and the cheaper one usually leaves you with more.",
    "Spread it out (diversify). One broad fund can hold thousands of companies, so one company tanking won't sink you.",
    "Time matters more than timing. Small amounts added regularly grow through compounding. Try the SEC compound interest calculator.",
    "Retirement accounts (IRA, 401(k)) are usually the best place to start, because of the tax breaks. See Retirement Accounts.",
    "Before trusting anyone with your money, look them up on Investor.gov. Real advisers show up there. " + NOTE
  ],
  shortcut: "One low-fee, broad index fund, automatic monthly deposit, don't look at it every day.",
  avoid: ["Don't chase hot tips, crypto hype, or anything that \"can't lose.\"", "Don't pay high fees or sales loads for a fund you could get cheaper.", "Don't sell in a panic when the market drops."],
  sources: [IDX, FEES, ALLOC, CI, SMALL],
  bud: ["See my next money step", "open"],
  m: M({ head: ["fine", "bored"], kw: ["invest", "investing", "stocks", "index fund", "etf", "mutual fund", "stock market", "compound interest", "brokerage", "grow money", "wealth"] })
},
{
  id: "monretire", grp: "money", title: "Retirement Accounts in Plain English", short: "401(k), IRA, and when to claim Social Security", mins: 6, e: 2,
  voice: "Retirement accounts are just regular investments wearing a tax-break jacket. The jacket is the point.",
  callouts: ["Get the match.", "401(k) or IRA.", "2026 limits.", "Claiming age matters."],
  steps: [
    "401(k) or 403(b): offered through work and taken straight from your paycheck. If there's a match, put in enough to get all of it.",
    "IRA: one you open yourself at a brokerage. Traditional means a tax break now and taxes later. Roth means taxes now and tax-free later. Either one needs earned income, or a working spouse.",
    "2026 limits: $24,500 for a 401(k), plus $8,000 extra if you're 50 or older. $7,500 for an IRA, plus $1,100 at 50 or older. For 2027, the 401(k) rises to $25,500 and the IRA stays at $7,500.",
    "Inside the account, the investing basics still apply: low-fee, broad funds. Target-date funds handle the mix for you.",
    "Social Security: full retirement age is 67 if you were born in 1960 or later. Claiming at 62 cuts the monthly check by up to 30% for life. Waiting past 67, up to 70, raises it.",
    "Married? The higher earner waiting can mean a bigger survivor benefit later. Worth a sit-down with your spouse and the SSA numbers.",
    "Can't work because of health? Look into Social Security disability. The benefit matches a full, unreduced retirement benefit.",
    "Not working and no retirement savings? Your rungs are the cushion and benefits. That's not falling behind, that's the right order. " + NOTE
  ],
  shortcut: "Get the full match, then an IRA with a low-fee target-date fund.",
  avoid: ["Don't cash out a 401(k) when you change jobs. Roll it over instead.", "Don't claim Social Security early just because you can. Run the numbers first.", "Don't buy products you don't understand because someone said \"guaranteed.\""],
  sources: [LIM26, LIM27, IRA, SSAGE, CLAIM, SSRET],
  bud: ["Add a retirement goal", "retire"],
  m: M({ head: ["fine", "anxious"], kw: ["retirement", "retire", "401k", "401(k)", "ira", "roth", "roth ira", "social security", "pension", "claiming age", "retirement savings", "403b"] })
},
{
  id: "montax", grp: "money", title: "Taxes: File Free, Keep More", short: "Free filing and credits people miss", mins: 5, e: 2,
  voice: "If you're paying someone a few hundred dollars to file a simple return, you're probably paying for something that's free.",
  callouts: ["Free File online.", "Free in-person help.", "Credits you might miss.", "Refund to your cushion."],
  steps: [
    "IRS Free File: free guided software if your adjusted gross income is $89,000 or less. Start at IRS.gov so you don't land on a paid look-alike.",
    "VITA and TCE: free in-person or remote tax prep by IRS-certified volunteers. They generally serve people who make about $70,000 or less, people with disabilities, and people 60 or older.",
    "State return too? Most states have an income tax; a few don't. Free File and VITA usually handle both.",
    "Credits people miss: the Earned Income Tax Credit (for people who work), plus credits for children and dependents. Volunteers check for these.",
    "Bring: ID, Social Security cards, every W-2, 1099, and SSA-1099, last year's return, and your bank info for direct deposit.",
    "Getting a refund? Send part of it straight to the emergency cushion before it disappears.",
    "Owe and can't pay? File on time anyway and ask the IRS for a payment plan. Penalties for not filing are steeper than penalties for paying late.",
    "In Money: add expected tax payments as bills so they're not a surprise. " + NOTE
  ],
  shortcut: "Find a VITA site on IRS.gov, book a slot, and bring your papers.",
  avoid: ["Don't pay for refund advance loans. Direct deposit is fast and free.", "Don't trust calls, texts, or emails claiming to be the IRS. The IRS starts with mail.", "Don't skip filing just because you can't pay."],
  sources: [FREE, VITA, EITC, CTAX],
  bud: ["Add a tax bill", "bill"],
  m: M({ kw: ["taxes", "tax", "file taxes", "irs", "refund", "tax refund", "free file", "vita", "eitc", "w2", "1099", "tax return", "owe taxes"] })
},
{
  id: "monlow", grp: "money", title: "Money on a Low-Energy Day", short: "Systems that run without you", mins: 4, e: 1,
  voice: "Willpower runs out by 2 p.m. Systems don't. Set it up once on a good day, and bad days can't wreck it.",
  callouts: ["Autopay runs itself.", "10-minute weekly check.", "Bills due after payday.", "Bank alerts."],
  steps: [
    "Autopay at least the minimum on every bill. Late fees are a tax on bad days. You can still pay extra by hand.",
    "Ask companies to move due dates to just after payday. Most will. Then the money is there before the bill.",
    "Set bank alerts: low balance, large purchase, deposit arrived. Let the bank watch so you don't have to.",
    "One money check a week, 10 minutes, same day each week. Update the balance in Money, tap Paid on anything done, and you're finished.",
    "Too fried for even that? Open Money and look at one number: Safe to spend. That's the whole check.",
    "Make impulse buying harder: delete saved cards, log out of shopping apps, and leave things in the cart for 48 hours.",
    "Paper pile? One folder, \"Money to-do.\" Everything goes in it. Empty it during the weekly check.",
    "Partner willing? Share the weekly check. Two people catch what one tired brain misses. " + NOTE
  ],
  shortcut: "Autopay minimums, alerts on, 10 minutes once a week.",
  avoid: ["Don't let autopay run unchecked on an account that's often low. Overdraft fees add up.", "Don't do money tasks when you're exhausted or upset. Wait for a good day.", "Don't shame yourself for a late fee. Fix the system instead."],
  sources: [BANK, SUBS, WIC],
  bud: ["Open Money", "open"],
  m: M({ head: ["overwhelmed", "anxious", "tired"], kw: ["autopay", "late fee", "forgot to pay", "adhd", "executive function", "low energy", "too tired", "money system", "automate", "bank alerts", "overdraft"] })
},
{
  id: "moncouple", grp: "money", title: "Money Talks With Your Partner", short: "Same team, same numbers", mins: 5, e: 2,
  voice: "Money fights usually aren't about money. They're about feeling unheard. Same team, same numbers, no blame.",
  callouts: ["Pick a calm time.", "Same screen.", "\"I feel\" and \"I need.\"", "Fun money for each."],
  steps: [
    "Pick a time: once a month to start, maybe with a treat after. Not right after a bad bill, not when either of you is fried.",
    "Look at the same numbers together. Open Money on one screen. Safe to spend, what's coming up, Monthly plan.",
    "Each person shares one goal and one worry. No fixing yet, just listen.",
    "Talk in \"I feel\" and \"I need,\" not \"you always.\" Disagreeing is fine. Blame isn't.",
    "Agree on a check-in amount, like any purchase over $100, where you talk first.",
    "Give each person their own fun money, no questions asked. It prevents a lot of fights.",
    "Split the jobs: who pays bills, who updates the balance, who handles insurance. Write it down.",
    "Getting heated? Either person can call a break. Pick a time to come back to it. " + NOTE
  ],
  shortcut: "Monthly 20-minute money date: same screen, one goal each, one worry each.",
  avoid: ["Don't ambush with money talk.", "Don't keep secret debts or accounts. That damages trust more than the debt.", "Don't keep score over who earns more."],
  sources: [OKC, WIC, PSU],
  bud: ["Open Money", "open"],
  m: M({ head: ["anxious", "fine"], who: ["family"], kw: ["partner", "spouse", "wife", "husband", "couple", "marriage", "money fight", "argue about money", "joint account", "household budget"] })
}
);
})();
