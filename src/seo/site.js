// Central site, route and SEO metadata.
// Used by the client router, the head manager and the build-time prerenderer,
// so every URL gets the same title / description / canonical / JSON-LD
// whether it is rendered on the server (crawlers, AI engines) or in the browser.

const envSiteUrl = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SITE_URL) || '';

export const SITE = {
  name: 'Ask Geo',
  legalName: 'Ask Geo Financial Services',
  url: (envSiteUrl || 'https://www.askgeo.in').replace(/\/$/, ''),
  logo: 'https://static.wixstatic.com/media/548938_d02490efa777416caf274ba6f2482d6e~mv2.png',
  ogImage: 'https://static.wixstatic.com/media/548938_d02490efa777416caf274ba6f2482d6e~mv2.png',
  founderImage: 'https://static.wixstatic.com/media/548938_b7923b7ddd8e422fb65978d9d97184a2~mv2.jpg',
  email: 'geoconsultant@gmail.com',
  phone: '+919960624271',
  phoneDisplay: '+91 99606 24271',
  founder: 'Geo Thomas',
  locale: 'en_IN',
  address: {
    streetAddress: 'Jai Ganesh Vision, B Wing, BR-2, Office No. 319',
    addressLocality: 'Akurdi, Pune',
    addressRegion: 'Maharashtra',
    postalCode: '411035',
    addressCountry: 'IN',
  },
  description:
    'Ask Geo is a Pune-based financial planning and wealth management practice offering goal-based planning, portfolio architecture and free precision financial calculators for Indian investors.',
};

// ---------------------------------------------------------------------------
// Page keys <-> paths (keeps the original `setCurrentPage('key')` API working)
// ---------------------------------------------------------------------------
export const PAGE_PATHS = {
  home: '/',
  about: '/about',
  services: '/services',
  insights: '/insights',
  contact: '/contact',
  tools: '/calculators',
  audit: '/financial-goal-audit',
  'legal-privacy': '/privacy-policy',
  'legal-terms': '/terms-of-service',
  'legal-disclosure': '/disclosure',
  'legal-regulatory': '/regulatory-information',
};

export const pageKeyFromPath = (pathname = '/') => {
  const p = normalizePath(pathname);
  if (p === '/') return 'home';
  if (p.startsWith('/calculators')) return 'tools';
  if (p.startsWith('/insights')) return 'insights';
  const hit = Object.entries(PAGE_PATHS).find(([, path]) => path === p);
  return hit ? hit[0] : 'notfound';
};

export const normalizePath = (pathname = '/') => {
  const clean = String(pathname).split('?')[0].split('#')[0];
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1);
  return clean || '/';
};

// ---------------------------------------------------------------------------
// Calculators
// ---------------------------------------------------------------------------
// `slug: null` = the hub (/calculators) which shows the Goal Audit tab first.
export const CALCULATORS = [
  {
    id: 'audit', slug: null, name: 'Goal Audit', category: 'Planning',
    title: 'Free Financial Calculators India – SIP, EMI, Retirement & Goal Planning',
    h1a: 'The Math of', h1b: 'Wealth Creation.',
    description: 'Free financial calculators for Indian investors: SIP, step-up SIP, lumpsum, SWP, EMI, FD, RD, PPF, NPS, CAGR, inflation, retirement, FIRE and goal planning, plus a guided financial goal audit.',
    intro: 'A guided financial discovery audit that checks your readiness, risk comfort, goals and suitability before showing any strategy.',
  },
  {
    id: 'sip', slug: 'sip-calculator', name: 'SIP Pro', category: 'Investing',
    title: 'SIP Calculator – Monthly SIP Returns & Maturity Value',
    h1a: 'SIP', h1b: 'Calculator.',
    description: 'Calculate the future value of a monthly SIP in mutual funds. See total invested, wealth gained and an indicative category-level allocation for your expected return.',
    formula: 'FV = P × [((1 + r)^n − 1) ÷ r], where P = monthly SIP, r = expected annual return ÷ 12, n = number of months.',
    howTo: ['Set your monthly investment amount.', 'Choose the investment period in years.', 'Pick a realistic expected annual return.', 'Read the projected future value, total invested and wealth gained.'],
    faqs: [
      { q: 'What is a SIP calculator?', a: 'A SIP calculator estimates the future value of investing a fixed amount every month, using monthly compounding at an assumed annual rate of return.' },
      { q: 'What return should I assume for an equity SIP?', a: 'Long-term Indian equity returns have historically ranged roughly 10–14% a year, but returns are not guaranteed. Use a conservative figure and review the plan periodically.' },
      { q: 'Is SIP better than a lumpsum investment?', a: 'A SIP spreads purchases over time (rupee-cost averaging) and suits regular income. A lumpsum can grow more if markets rise steadily after investing, but carries more timing risk.' },
    ],
  },
  {
    id: 'stepup', slug: 'step-up-sip-calculator', name: 'Step-Up SIP', category: 'Investing',
    title: 'Step-Up SIP Calculator – Annual Top-Up SIP Returns',
    h1a: 'Step-Up SIP', h1b: 'Calculator.',
    description: 'See how increasing your SIP by a fixed percentage every year accelerates wealth creation compared with a flat SIP.',
    formula: 'Each year the monthly SIP grows by the step-up %, and every instalment compounds monthly at the expected return until maturity.',
    howTo: ['Enter your starting monthly SIP.', 'Set the annual step-up percentage (often matched to salary growth).', 'Choose the period and expected return.', 'Compare the maturity value against the total invested.'],
    faqs: [
      { q: 'What is a step-up SIP?', a: 'A step-up (top-up) SIP increases the monthly instalment by a fixed percentage or amount every year, so your investing keeps pace with income growth.' },
      { q: 'How much step-up is sensible?', a: 'Many investors use 5–15% a year, roughly in line with expected salary increments.' },
      { q: 'Does a step-up SIP really make a big difference?', a: 'Yes. Because larger instalments still get years of compounding, a 10% annual step-up can produce a substantially larger corpus than a flat SIP over 15–20 years.' },
    ],
  },
  {
    id: 'stp', slug: 'stp-calculator', name: 'STP to SIP', category: 'Investing',
    title: 'STP Calculator – Systematic Transfer Plan Returns',
    h1a: 'STP', h1b: 'Calculator.',
    description: 'Plan a Systematic Transfer Plan: park a lumpsum in a lower-risk fund and transfer it monthly into an equity fund. See the combined value at the end of the transfer period.',
    formula: 'The source balance earns the source return each month while a fixed amount moves to the target fund, where each transfer compounds at the target return.',
    howTo: ['Enter the lumpsum you want to deploy.', 'Choose the number of monthly transfers.', 'Set the expected returns of the source and target funds.', 'Review the projected combined value.'],
    faqs: [
      { q: 'What is an STP?', a: 'A Systematic Transfer Plan moves a fixed amount at regular intervals from one mutual fund (usually liquid or debt) to another (usually equity) within the same fund house.' },
      { q: 'Why use an STP instead of investing a lumpsum at once?', a: 'It reduces market-timing risk on a large amount while the parked money still earns debt-like returns.' },
      { q: 'Are STP transfers taxable?', a: 'Each transfer is a redemption from the source fund, so capital-gains tax rules apply to that redemption.' },
    ],
  },
  {
    id: 'lumpsum', slug: 'lumpsum-calculator', name: 'Lumpsum', category: 'Investing',
    title: 'Lumpsum Calculator – One-Time Investment Returns',
    h1a: 'Lumpsum', h1b: 'Calculator.',
    description: 'Estimate the future value of a one-time investment with annual compounding at your expected rate of return.',
    formula: 'FV = P × (1 + r)^t, where P = amount invested, r = annual return, t = years.',
    howTo: ['Enter the one-time investment.', 'Choose the holding period.', 'Set the expected annual return.', 'See the future value and wealth gained.'],
    faqs: [
      { q: 'How is lumpsum return calculated?', a: 'With annual compounding: future value = principal × (1 + rate)^years.' },
      { q: 'When does a lumpsum make sense?', a: 'When you have a large surplus, a long horizon and can tolerate short-term volatility. Otherwise an STP can stagger the entry.' },
      { q: 'Are the returns guaranteed?', a: 'No. Market-linked returns vary; the calculator shows an illustration at a constant assumed rate.' },
    ],
  },
  {
    id: 'emivssip', slug: 'emi-vs-sip-calculator', name: 'EMI vs SIP', category: 'Loans',
    title: 'EMI vs SIP Calculator – Opportunity Cost of a Loan',
    h1a: 'EMI vs SIP', h1b: 'Calculator.',
    description: 'Compare paying an EMI with investing the same amount in a SIP to see the wealth a loan costs you over its tenure.',
    formula: 'EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1); the same EMI invested monthly is compounded at the market return for n months.',
    howTo: ['Enter the loan amount, tenure and interest rate.', 'Set an expected market return.', 'Compare total interest paid with the wealth the same EMI could build.'],
    faqs: [
      { q: 'What does EMI vs SIP show?', a: 'It shows the opportunity cost of debt: the corpus you could have built by investing your EMI instead of paying interest.' },
      { q: 'Should I avoid loans entirely?', a: 'Not necessarily. Productive loans such as a home loan can make sense; the comparison helps you decide tenure, prepayment and investment balance.' },
      { q: 'Is the market return assured?', a: 'No. Loan interest is certain, market returns are not. Use conservative assumptions.' },
    ],
  },
  {
    id: 'emimatch', slug: 'emi-match-sip-calculator', name: 'EMI Match SIP', category: 'Loans',
    title: 'EMI Match SIP Calculator – Buy With a SIP Instead of a Loan',
    h1a: 'EMI Match', h1b: 'SIP Calculator.',
    description: 'Find out whether investing your would-be EMI in a SIP lets you buy a car, bike or gadget outright, and how much interest you save.',
    formula: 'Loan EMI is computed on (asset cost − down payment); the same monthly amount is projected as a SIP at the expected return over the same tenure.',
    howTo: ['Enter the asset cost and down payment.', 'Set the loan tenure and rate.', 'Set the SIP return and compare the outcome.'],
    faqs: [
      { q: 'What is an EMI match SIP?', a: 'It is a strategy where you invest the amount you would pay as EMI into a SIP and buy the asset later with cash.' },
      { q: 'Who is this useful for?', a: 'Anyone planning a discretionary purchase that can wait a few years.' },
      { q: 'Does the asset price stay the same?', a: 'Prices may rise with inflation; keep a buffer in your expected return or target amount.' },
    ],
  },
  {
    id: 'prepayment', slug: 'home-loan-prepayment-calculator', name: 'EMI Prepayment', category: 'Loans',
    title: 'Home Loan Prepayment Calculator – Extra EMI Savings',
    h1a: 'Home Loan Prepayment', h1b: 'Calculator.',
    description: 'See how keeping your original EMI after a rate cut and paying extra EMIs every year shortens your home loan and cuts total interest.',
    formula: 'The outstanding balance is reduced month by month by (EMI − interest) plus any extra EMIs, until it reaches zero.',
    howTo: ['Enter the loan amount, original rate and tenure.', 'Enter the current (reduced) rate.', 'Set the number and size of extra EMIs per year.', 'Compare tenure and interest saved.'],
    faqs: [
      { q: 'Is it better to reduce EMI or tenure when prepaying?', a: 'Reducing tenure usually saves more interest; reducing EMI improves monthly cash flow.' },
      { q: 'Are there prepayment charges on home loans?', a: 'In India, banks generally cannot levy prepayment penalties on floating-rate home loans to individual borrowers. Check your loan agreement for fixed-rate loans.' },
      { q: 'How much can one extra EMI a year save?', a: 'On a 20-year loan, one extra EMI per year can cut several years off the tenure, depending on the rate.' },
    ],
  },
  {
    id: 'smartemi', slug: 'zero-cost-emi-calculator', name: 'Zero-Cost EMI', category: 'Loans',
    title: 'Zero-Cost EMI Calculator – Recover Loan Interest With a SIP',
    h1a: 'Zero-Cost EMI', h1b: 'Calculator.',
    description: 'Work out the parallel SIP needed alongside your EMI so that the SIP corpus recovers the total interest (or the full amount) you pay on your loan.',
    formula: 'Required SIP = target recovery amount × r ÷ ((1 + r)^n − 1), with r = monthly SIP return and n = loan months.',
    howTo: ['Enter the loan amount, tenure and rate.', 'Choose whether to recover only interest or the full outflow.', 'Set the SIP return and read the required monthly SIP.'],
    faqs: [
      { q: 'What is a zero-cost EMI strategy?', a: 'Running a small SIP alongside the loan so that its maturity value offsets the interest you pay, making the loan effectively "free" over its tenure.' },
      { q: 'Is this the same as a no-cost EMI offer?', a: 'No. Retail "no-cost EMI" offers are discounts by sellers; this is an investment strategy to recover interest.' },
      { q: 'What if returns are lower?', a: 'The SIP may recover less than planned. Review the SIP every year.' },
    ],
  },
  {
    id: 'earlyclosure', slug: 'loan-early-closure-calculator', name: 'Early Debt Freedom', category: 'Loans',
    title: 'Loan Early Closure Calculator – Become Debt-Free Faster',
    h1a: 'Early Debt Freedom', h1b: 'Calculator.',
    description: 'Calculate the parallel SIP needed to build a corpus that closes your loan early, in your chosen number of years.',
    formula: 'The outstanding principal at the target year is the corpus needed; the SIP to reach it = corpus × r ÷ ((1 + r)^n − 1).',
    howTo: ['Enter loan amount, rate and original tenure.', 'Choose the year you want to be debt-free.', 'Set the SIP return and read the required SIP.'],
    faqs: [
      { q: 'How can I close a home loan early?', a: 'By prepaying from savings, increasing EMIs, or building a parallel investment corpus to foreclose the loan at a target date.' },
      { q: 'Should I invest or prepay?', a: 'Compare your post-tax loan rate with expected post-tax investment returns and your comfort with market risk.' },
      { q: 'Is foreclosure charged?', a: 'Floating-rate home loans to individuals generally have no foreclosure charge in India; verify with your lender.' },
    ],
  },
  {
    id: 'fire', slug: 'fire-calculator', name: 'F.I.R.E Target', category: 'Retirement',
    title: 'FIRE Calculator India – Financial Independence, Retire Early',
    h1a: 'F.I.R.E.', h1b: 'Calculator.',
    description: 'Estimate the corpus you need for Financial Independence and Early Retirement based on today\'s expenses, inflation and years to retirement.',
    formula: 'Target corpus = (current annual expenses × (1 + inflation)^years) × 30.',
    howTo: ['Enter your current monthly expenses.', 'Choose years to retirement.', 'Set expected inflation.', 'Read your inflation-adjusted FIRE corpus.'],
    faqs: [
      { q: 'What is FIRE?', a: 'Financial Independence, Retire Early: building a corpus large enough that its returns cover your living expenses so work becomes optional.' },
      { q: 'Why 30× annual expenses?', a: 'It corresponds to a withdrawal rate of about 3.3%, a more conservative buffer than the US "4% rule" for Indian inflation levels.' },
      { q: 'Does the corpus include healthcare?', a: 'Plan health insurance and an emergency fund separately on top of the FIRE corpus.' },
    ],
  },
  {
    id: 'goal', slug: 'goal-planner-calculator', name: 'Goal Planner', category: 'Planning',
    title: 'Goal Planner Calculator – Monthly SIP Needed for Any Goal',
    h1a: 'Goal Planner', h1b: 'Calculator.',
    description: 'Work backwards from a target amount to find the monthly SIP you need to reach it in a given number of years.',
    formula: 'Required SIP = Goal × r ÷ ((1 + r)^n − 1), with r = monthly return and n = months.',
    howTo: ['Enter your target amount.', 'Choose the years to your goal.', 'Set the expected return.', 'Read the monthly SIP required.'],
    faqs: [
      { q: 'How do I calculate the SIP needed for a goal?', a: 'Divide the goal by the future-value factor of a monthly annuity at your expected return: SIP = Goal × r ÷ ((1 + r)^n − 1).' },
      { q: 'Should I inflate my goal amount?', a: 'Yes. Use the inflation calculator to convert today\'s cost into the future cost first.' },
      { q: 'What if I cannot afford the required SIP?', a: 'Extend the timeline, start with a step-up SIP, or add a lumpsum.' },
    ],
  },
  // ---------------- New calculators ----------------
  {
    id: 'emi', slug: 'emi-calculator', name: 'Loan EMI', category: 'Loans', isNew: true,
    title: 'EMI Calculator – Home, Car & Personal Loan EMI',
    h1a: 'Loan EMI', h1b: 'Calculator.',
    description: 'Calculate the monthly EMI, total interest and total repayment for any home, car or personal loan, with a year-by-year amortisation schedule.',
    formula: 'EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P = loan amount, r = annual rate ÷ 12, n = months.',
    howTo: ['Enter the loan amount.', 'Set the interest rate.', 'Choose the tenure in years.', 'Read the EMI, total interest and yearly principal/interest split.'],
    faqs: [
      { q: 'How is EMI calculated?', a: 'EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), using the monthly rate r and number of monthly instalments n.' },
      { q: 'Why is most of the early EMI interest?', a: 'Interest is charged on the outstanding balance, which is highest at the start, so early EMIs are mostly interest and later EMIs mostly principal.' },
      { q: 'How can I reduce my EMI burden?', a: 'Make a larger down payment, choose a longer tenure (which raises total interest), negotiate a lower rate, or prepay when you can.' },
    ],
  },
  {
    id: 'swp', slug: 'swp-calculator', name: 'SWP', category: 'Retirement', isNew: true,
    title: 'SWP Calculator – Systematic Withdrawal Plan Income',
    h1a: 'SWP', h1b: 'Calculator.',
    description: 'Plan a regular monthly income from your mutual fund corpus with a Systematic Withdrawal Plan and see how long the money lasts.',
    formula: 'Each month the balance grows at r = annual return ÷ 12, then the withdrawal is deducted: B(m) = B(m−1) × (1 + r) − W.',
    howTo: ['Enter your starting corpus.', 'Set the monthly withdrawal.', 'Set the expected return and the period.', 'See the final balance, total withdrawn and how long the corpus lasts.'],
    faqs: [
      { q: 'What is an SWP?', a: 'A Systematic Withdrawal Plan redeems a fixed amount from a mutual fund at regular intervals, creating a pension-like cash flow.' },
      { q: 'What is a safe SWP withdrawal rate?', a: 'Withdrawing 4–6% of the corpus a year from a balanced portfolio has historically been sustainable over long periods, but it depends on returns and inflation.' },
      { q: 'How are SWP withdrawals taxed?', a: 'Only the capital-gains portion of each redemption is taxed, which can make SWP more tax-efficient than interest income.' },
    ],
  },
  {
    id: 'fd', slug: 'fd-calculator', name: 'Fixed Deposit', category: 'Savings', isNew: true,
    title: 'FD Calculator – Fixed Deposit Maturity & Interest',
    h1a: 'Fixed Deposit', h1b: 'Calculator.',
    description: 'Calculate fixed deposit maturity value and interest earned with monthly, quarterly, half-yearly or yearly compounding.',
    formula: 'A = P × (1 + r ÷ k)^(k × t), where k = compounding periods per year (4 for quarterly).',
    howTo: ['Enter the deposit amount.', 'Set the FD interest rate.', 'Choose tenure and compounding frequency.', 'Read the maturity value and interest earned.'],
    faqs: [
      { q: 'How do banks compound FD interest?', a: 'Most Indian banks compound cumulative FD interest quarterly.' },
      { q: 'Is FD interest taxable?', a: 'Yes, FD interest is added to your income and taxed at your slab rate. TDS may apply above the threshold.' },
      { q: 'FD or debt mutual fund?', a: 'FDs offer fixed returns and deposit insurance up to ₹5 lakh per bank; debt funds offer liquidity and market-linked returns. Choose by goal, horizon and tax bracket.' },
    ],
  },
  {
    id: 'rd', slug: 'rd-calculator', name: 'Recurring Deposit', category: 'Savings', isNew: true,
    title: 'RD Calculator – Recurring Deposit Maturity Value',
    h1a: 'Recurring Deposit', h1b: 'Calculator.',
    description: 'Calculate the maturity value of a monthly recurring deposit using the quarterly compounding method used by Indian banks.',
    formula: 'Maturity = Σ R × (1 + r ÷ 4)^(4 × m ÷ 12), summed over each instalment, where m = months that instalment stays invested.',
    howTo: ['Enter your monthly deposit.', 'Set the RD interest rate.', 'Choose the tenure.', 'Read the maturity value and total interest.'],
    faqs: [
      { q: 'How is RD interest calculated in India?', a: 'Banks compound RD interest quarterly; each monthly instalment earns interest for the months it remains deposited.' },
      { q: 'RD or SIP?', a: 'An RD gives fixed, low-risk returns for short goals. A SIP in equity funds suits long-term goals with higher, market-linked returns.' },
      { q: 'Is RD interest taxable?', a: 'Yes, at your income-tax slab rate.' },
    ],
  },
  {
    id: 'ppf', slug: 'ppf-calculator', name: 'PPF', category: 'Savings', isNew: true,
    title: 'PPF Calculator – Public Provident Fund Maturity',
    h1a: 'PPF', h1b: 'Calculator.',
    description: 'Estimate your Public Provident Fund maturity value for yearly deposits up to ₹1.5 lakh, over 15 years or with 5-year extensions.',
    formula: 'Maturity = D × [((1 + r)^n − 1) ÷ r] × (1 + r), assuming the yearly deposit D is made at the start of each year.',
    howTo: ['Enter your yearly deposit (₹500 – ₹1,50,000).', 'Check or adjust the current PPF rate.', 'Choose 15 years or an extended tenure.', 'Read the maturity value and tax-free interest.'],
    faqs: [
      { q: 'What is the PPF lock-in period?', a: 'PPF matures after 15 financial years and can be extended in blocks of 5 years, with or without fresh contributions.' },
      { q: 'Is PPF tax-free?', a: 'PPF has EEE status: deposits qualify for Section 80C under the old regime, and interest and maturity are tax-free.' },
      { q: 'How often does the PPF rate change?', a: 'The government reviews small-savings rates every quarter. Check the latest rate before planning.' },
    ],
  },
  {
    id: 'nps', slug: 'nps-calculator', name: 'NPS Pension', category: 'Retirement', isNew: true,
    title: 'NPS Calculator – National Pension System Corpus & Pension',
    h1a: 'NPS Pension', h1b: 'Calculator.',
    description: 'Estimate your NPS corpus at 60, the tax-free lumpsum you can withdraw and the monthly pension from the annuity portion.',
    formula: 'Corpus = monthly contribution compounded monthly until 60; pension = (corpus × annuity %) × annuity rate ÷ 12.',
    howTo: ['Enter your current age and monthly contribution.', 'Set the expected return.', 'Choose the annuity share (minimum 40%) and annuity rate.', 'Read the corpus, lumpsum and monthly pension.'],
    faqs: [
      { q: 'How much of the NPS corpus must buy an annuity?', a: 'At least 40% of the corpus must be used to buy an annuity at exit; up to 60% can be withdrawn as a tax-free lumpsum.' },
      { q: 'What tax benefits does NPS offer?', a: 'Contributions qualify under Section 80CCD(1) and an extra ₹50,000 under 80CCD(1B) in the old regime; employer contributions under 80CCD(2) are allowed in both regimes.' },
      { q: 'Is the annuity income taxable?', a: 'Yes, annuity pension is taxed as income in the year received.' },
    ],
  },
  {
    id: 'cagr', slug: 'cagr-calculator', name: 'CAGR', category: 'Investing', isNew: true,
    title: 'CAGR Calculator – Compound Annual Growth Rate',
    h1a: 'CAGR', h1b: 'Calculator.',
    description: 'Calculate the compound annual growth rate (CAGR) and absolute return of any investment from its starting value, ending value and holding period.',
    formula: 'CAGR = (Ending value ÷ Beginning value)^(1 ÷ years) − 1.',
    howTo: ['Enter the starting value.', 'Enter the ending value.', 'Enter the holding period in years.', 'Read the CAGR and absolute return.'],
    faqs: [
      { q: 'What is CAGR?', a: 'CAGR is the constant yearly rate at which an investment would have grown from its beginning to ending value, smoothing out year-to-year volatility.' },
      { q: 'CAGR vs absolute return?', a: 'Absolute return is total growth regardless of time; CAGR annualises it so investments held for different periods can be compared.' },
      { q: 'Can I use CAGR for SIPs?', a: 'No. SIPs have multiple cash flows, so XIRR is the right measure. CAGR suits a single lumpsum investment.' },
    ],
  },
  {
    id: 'inflation', slug: 'inflation-calculator', name: 'Inflation', category: 'Planning', isNew: true,
    title: 'Inflation Calculator India – Future Cost & Purchasing Power',
    h1a: 'Inflation', h1b: 'Calculator.',
    description: 'See what today\'s expenses will cost in the future and how much purchasing power your money loses to inflation.',
    formula: 'Future cost = Today\'s cost × (1 + inflation)^years; future purchasing power = Amount ÷ (1 + inflation)^years.',
    howTo: ['Enter today\'s cost or amount.', 'Set the expected inflation rate.', 'Choose the number of years.', 'Read the future cost and lost purchasing power.'],
    faqs: [
      { q: 'What inflation rate should I assume in India?', a: 'Retail (CPI) inflation has averaged roughly 5–6% over the long term; education and healthcare costs often rise faster, around 8–10%.' },
      { q: 'Why does inflation matter for goals?', a: 'A goal that costs ₹10 lakh today can cost about ₹18 lakh in 10 years at 6% inflation, so targets must be inflation-adjusted.' },
      { q: 'How do I beat inflation?', a: 'Invest in assets whose post-tax returns exceed inflation over your time horizon, such as diversified equity for long-term goals.' },
    ],
  },
  {
    id: 'retirement', slug: 'retirement-calculator', name: 'Retirement Planner', category: 'Retirement', isNew: true,
    title: 'Retirement Calculator India – Corpus & Monthly SIP Needed',
    h1a: 'Retirement', h1b: 'Planner.',
    description: 'Estimate the retirement corpus you need, adjusted for inflation and life expectancy, and the monthly SIP required to get there.',
    formula: 'Corpus = present value at retirement of inflation-rising expenses over retirement years (real return = (1 + post-retirement return) ÷ (1 + inflation) − 1); SIP closes the gap after your existing savings grow.',
    howTo: ['Enter your current age, retirement age and life expectancy.', 'Enter current monthly expenses and expected inflation.', 'Set pre- and post-retirement returns and existing savings.', 'Read the corpus needed and the monthly SIP required.'],
    faqs: [
      { q: 'How much do I need to retire in India?', a: 'It depends on expenses, inflation, retirement age and life expectancy. A common rough guide is 25–35 times your annual expenses at retirement.' },
      { q: 'Why use a lower post-retirement return?', a: 'Retirees usually shift to a more conservative portfolio to reduce volatility, which lowers the expected return.' },
      { q: 'Should I plan for living to 85 or 90?', a: 'Yes. Planning for a longer life reduces the risk of outliving your savings.' },
    ],
  },
];

export const calculatorBySlug = (slug) => CALCULATORS.find((c) => c.slug === slug);
export const calculatorById = (id) => CALCULATORS.find((c) => c.id === id);
export const calculatorPath = (calc) => (calc && calc.slug ? `/calculators/${calc.slug}` : '/calculators');

// ---------------------------------------------------------------------------
// Insights / articles
// ---------------------------------------------------------------------------
export const slugify = (text = '') => String(text)
  .toLowerCase()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

export const ARTICLES = [
  {
    title: 'The Impact of Global Rates on Indian Equities',
    date: 'April 2026', isoDate: '2026-04-01',
    category: 'Macroeconomics',
    content: "The Reserve Bank of India has maintained a distinct posture relative to global central banks. As global rates remain an important variable, Indian markets continue to digest the implications for foreign institutional flows.\n\nHistorically, a tightening global liquidity environment can create short-term volatility in emerging markets. However, India's domestic consumption story, corporate earnings base, and structural growth potential remain important long-term anchors.\n\nInvestors should look beyond immediate rate commentary and focus on asset allocation, risk management, and time horizon.",
  },
  {
    title: 'Debt Market Opportunities in a Shifting Cycle',
    date: 'March 2026', isoDate: '2026-03-01',
    category: 'Debt Strategy',
    content: 'Debt markets can play a critical role in portfolio stability, especially when investors need predictable cash flow and lower volatility.\n\nTarget maturity, short-duration, and high-quality fixed-income buckets can help investors align investment choices with time horizons. The objective is not only return, but also liquidity, tax efficiency, and capital protection.\n\nA staggered approach can help reduce timing risk and create a more balanced long-term portfolio.',
  },
  {
    title: 'Decoding Budget Implications for Investors',
    date: 'February 2026', isoDate: '2026-02-01',
    category: 'Taxation',
    content: "Budget announcements can influence taxation, savings behaviour, capital gains, and sector-level expectations.\n\nFor investors, the right response is not emotional portfolio churn but a careful review of post-tax returns, investment holding periods, and goal timelines.\n\nA good portfolio should be built for changing tax and market environments while still staying aligned with the investor's life goals.",
  },
  {
    title: 'Why Flexi-Cap Strategies Matter',
    date: 'January 2026', isoDate: '2026-01-01',
    category: 'Mutual Funds',
    content: 'Flexi-cap strategies allow allocation across large-cap, mid-cap, and small-cap opportunities depending on market valuation and manager view.\n\nThis flexibility can help investors participate in growth while avoiding overdependence on one market-cap segment. However, fund selection and suitability still matter.\n\nInvestors should review risk profile, investment horizon, and overall portfolio overlap before choosing any market-linked product.',
  },
  {
    title: 'Understanding Systematic Transfer Plans',
    date: 'December 2025', isoDate: '2025-12-01',
    category: 'Wealth Basics',
    content: 'A Systematic Transfer Plan can help investors deploy a large lump sum gradually instead of investing the full amount at once.\n\nThe approach can reduce timing anxiety and create a disciplined transfer mechanism from a relatively stable bucket into a growth-oriented bucket.\n\nIt is especially useful when the investor has a clear deployment horizon and does not want to make a single market-timing decision.',
  },
  {
    title: 'The Rise of Passive Investing in India',
    date: 'November 2025', isoDate: '2025-11-01',
    category: 'ETFs',
    content: 'Passive investing through index funds and ETFs has become increasingly relevant as investors look for low-cost, transparent, rules-based exposure.\n\nA passive allocation can work well as the core of a long-term portfolio, while active strategies may still have a role in less efficient parts of the market.\n\nThe final mix should depend on investor goals, risk appetite, time horizon, and cost sensitivity.',
  },
].map((a) => ({ ...a, slug: slugify(a.title) }));

export const articleBySlug = (slug) => ARTICLES.find((a) => a.slug === slug);

// ---------------------------------------------------------------------------
// Static page metadata
// ---------------------------------------------------------------------------
const STATIC_PAGES = {
  '/': {
    title: 'Ask Geo | Financial Planning & Wealth Management in Pune',
    description: 'Ask Geo is a Pune-based financial planning and wealth management practice led by Geo Thomas, offering goal-based planning, portfolio architecture and free SIP, EMI and retirement calculators.',
    type: 'WebPage', crumb: null,
  },
  '/about': {
    title: 'About Ask Geo & Founder Geo Thomas | Ask Geo',
    description: 'Learn about Ask Geo Financial Services, our client-first philosophy, our planning pillars and our founder Geo Thomas.',
    type: 'AboutPage', crumb: 'About',
  },
  '/services': {
    title: 'Financial Planning, Wealth & Portfolio Management Services | Ask Geo',
    description: 'Goal-based financial planning, wealth management, portfolio architecture and onboarding for individuals and families across India.',
    type: 'WebPage', crumb: 'Services',
  },
  '/insights': {
    title: 'Market Insights & Investing Notes | Ask Geo',
    description: 'Market explainers, financial planning notes and investment perspectives for Indian investors from Ask Geo.',
    type: 'CollectionPage', crumb: 'Insights',
  },
  '/contact': {
    title: 'Contact Ask Geo – Financial Advisor in Akurdi, Pune',
    description: 'Contact Ask Geo Financial Services in Akurdi, Pune. Call +91 99606 24271 or send a message to book a financial planning conversation.',
    type: 'ContactPage', crumb: 'Contact',
  },
  '/financial-goal-audit': {
    title: 'Free Financial Goal Audit – Risk Profile & Plan | Ask Geo',
    description: 'A guided financial discovery audit for first-time investors with risk profiling, suitability checks and scenario-based planning projections.',
    type: 'WebPage', crumb: 'Financial Goal Audit',
  },
  '/privacy-policy': { title: 'Privacy Policy | Ask Geo', description: 'How Ask Geo collects, uses, stores and protects your personal data.', type: 'WebPage', crumb: 'Privacy Policy' },
  '/terms-of-service': { title: 'Terms of Service | Ask Geo', description: 'Terms governing the use of the Ask Geo website, calculators and reports.', type: 'WebPage', crumb: 'Terms of Service' },
  '/disclosure': { title: 'Disclosure | Ask Geo', description: 'Important disclosures about the illustrative nature of Ask Geo calculators, projections and content.', type: 'WebPage', crumb: 'Disclosure' },
  '/regulatory-information': { title: 'Regulatory Information | Ask Geo', description: 'Regulatory information about the services offered through the Ask Geo website.', type: 'WebPage', crumb: 'Regulatory Information' },
};

export const NOT_FOUND_META = {
  title: 'Page Not Found | Ask Geo',
  description: 'The page you are looking for does not exist. Explore Ask Geo financial calculators, services and insights.',
  noindex: true,
};

// Every indexable route (used for prerendering and the sitemap).
export const getAllRoutes = () => [
  ...Object.keys(STATIC_PAGES),
  '/calculators',
  ...CALCULATORS.filter((c) => c.slug).map(calculatorPath),
  ...ARTICLES.map((a) => `/insights/${a.slug}`),
];

// ---------------------------------------------------------------------------
// JSON-LD builders
// ---------------------------------------------------------------------------
const abs = (path) => `${SITE.url}${path === '/' ? '/' : path}`;
const ORG_ID = `${SITE.url}/#organization`;
const SITE_ID = `${SITE.url}/#website`;
const FOUNDER_ID = `${SITE.url}/#founder`;

const orgNode = () => ({
  '@type': ['FinancialService', 'Organization'],
  '@id': ORG_ID,
  name: SITE.legalName,
  alternateName: SITE.name,
  url: abs('/'),
  logo: SITE.logo,
  image: SITE.ogImage,
  description: SITE.description,
  email: SITE.email,
  telephone: SITE.phone,
  priceRange: '$$',
  areaServed: { '@type': 'Country', name: 'India' },
  address: { '@type': 'PostalAddress', ...SITE.address },
  founder: { '@id': FOUNDER_ID },
  contactPoint: [{ '@type': 'ContactPoint', telephone: SITE.phone, email: SITE.email, contactType: 'customer service', areaServed: 'IN', availableLanguage: ['English', 'Hindi', 'Marathi'] }],
  sameAs: [],
});

const founderNode = () => ({
  '@type': 'Person',
  '@id': FOUNDER_ID,
  name: SITE.founder,
  image: SITE.founderImage,
  jobTitle: 'Founder & Financial Planner',
  worksFor: { '@id': ORG_ID },
});

const websiteNode = () => ({
  '@type': 'WebSite',
  '@id': SITE_ID,
  url: abs('/'),
  name: SITE.legalName,
  publisher: { '@id': ORG_ID },
  inLanguage: 'en-IN',
});

const breadcrumbNode = (url, items) => ({
  '@type': 'BreadcrumbList',
  '@id': `${url}#breadcrumb`,
  itemListElement: [{ name: 'Home', path: '/' }, ...items].map((it, i) => ({
    '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path),
  })),
});

const faqNode = (url, faqs) => ({
  '@type': 'FAQPage',
  '@id': `${url}#faq`,
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

const webPageNode = (url, meta, type = 'WebPage', extra = {}) => ({
  '@type': type,
  '@id': `${url}#webpage`,
  url,
  name: meta.title,
  description: meta.description,
  isPartOf: { '@id': SITE_ID },
  about: { '@id': ORG_ID },
  inLanguage: 'en-IN',
  ...extra,
});

// ---------------------------------------------------------------------------
// Route meta resolver
// ---------------------------------------------------------------------------
export const getRouteMeta = (pathname = '/') => {
  const path = normalizePath(pathname);
  const url = abs(path);
  const graph = [orgNode(), websiteNode()];
  let meta;

  if (STATIC_PAGES[path]) {
    const p = STATIC_PAGES[path];
    meta = { title: p.title, description: p.description };
    const crumbs = p.crumb ? [{ name: p.crumb, path }] : [];
    graph.push(webPageNode(url, meta, p.type, crumbs.length ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}));
    if (crumbs.length) graph.push(breadcrumbNode(url, crumbs));
    if (path === '/' || path === '/about') graph.push(founderNode());
    if (path === '/insights') {
      graph.push({
        '@type': 'ItemList', '@id': `${url}#articles`,
        itemListElement: ARTICLES.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/insights/${a.slug}`), name: a.title })),
      });
    }
  } else if (path === '/calculators' || path.startsWith('/calculators/')) {
    const slug = path === '/calculators' ? null : path.replace('/calculators/', '');
    const calc = slug ? calculatorBySlug(slug) : calculatorById('audit');
    if (!calc) return { ...NOT_FOUND_META, path, url, notFound: true, jsonLd: null };
    meta = { title: `${calc.title} | Ask Geo`, description: calc.description };
    const crumbs = [{ name: 'Calculators', path: '/calculators' }];
    if (slug) crumbs.push({ name: calc.title.split(' – ')[0], path });
    graph.push(webPageNode(url, meta, slug ? 'WebPage' : 'CollectionPage', { breadcrumb: { '@id': `${url}#breadcrumb` } }));
    graph.push(breadcrumbNode(url, crumbs));
    if (slug) {
      graph.push({
        '@type': 'WebApplication',
        '@id': `${url}#app`,
        name: calc.title.split(' – ')[0],
        url,
        description: calc.description,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Any (web browser)',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
        provider: { '@id': ORG_ID },
      });
      if (calc.faqs && calc.faqs.length) graph.push(faqNode(url, calc.faqs));
    } else {
      graph.push({
        '@type': 'ItemList', '@id': `${url}#calculators`,
        itemListElement: CALCULATORS.filter((c) => c.slug).map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(calculatorPath(c)), name: c.title.split(' – ')[0] })),
      });
    }
  } else if (path.startsWith('/insights/')) {
    const article = articleBySlug(path.replace('/insights/', ''));
    if (!article) return { ...NOT_FOUND_META, path, url, notFound: true, jsonLd: null };
    const desc = article.content.split('\n')[0].slice(0, 155).trim();
    meta = { title: `${article.title} | Ask Geo Insights`, description: desc, ogType: 'article' };
    graph.push(webPageNode(url, meta, 'WebPage', { breadcrumb: { '@id': `${url}#breadcrumb` } }));
    graph.push(breadcrumbNode(url, [{ name: 'Insights', path: '/insights' }, { name: article.title, path }]));
    graph.push(founderNode());
    graph.push({
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: article.title,
      description: desc,
      articleSection: article.category,
      datePublished: article.isoDate,
      dateModified: article.isoDate,
      author: { '@id': FOUNDER_ID },
      publisher: { '@id': ORG_ID },
      mainEntityOfPage: { '@id': `${url}#webpage` },
      image: SITE.ogImage,
      inLanguage: 'en-IN',
    });
  } else {
    return { ...NOT_FOUND_META, path, url, notFound: true, jsonLd: null };
  }

  return {
    ...meta,
    path,
    url,
    jsonLd: { '@context': 'https://schema.org', '@graph': graph },
  };
};

// ---------------------------------------------------------------------------
// Head rendering (string for prerender, DOM for client navigation)
// ---------------------------------------------------------------------------
const escAttr = (v) => String(v ?? '')
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// JSON inside <script> must not be able to close the tag.
export const safeJson = (obj) => JSON.stringify(obj)
  .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
  .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const headEntries = (meta) => {
  const robots = meta.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const list = [
    ['meta', { name: 'description', content: meta.description }],
    ['meta', { name: 'robots', content: robots }],
    ['meta', { property: 'og:type', content: meta.ogType || 'website' }],
    ['meta', { property: 'og:site_name', content: SITE.legalName }],
    ['meta', { property: 'og:locale', content: SITE.locale }],
    ['meta', { property: 'og:title', content: meta.title }],
    ['meta', { property: 'og:description', content: meta.description }],
    ['meta', { property: 'og:image', content: SITE.ogImage }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: meta.title }],
    ['meta', { name: 'twitter:description', content: meta.description }],
    ['meta', { name: 'twitter:image', content: SITE.ogImage }],
  ];
  if (!meta.noindex) {
    list.push(['link', { rel: 'canonical', href: meta.url }]);
    list.push(['meta', { property: 'og:url', content: meta.url }]);
  }
  return list;
};

export const renderHeadTags = (meta) => {
  const tags = headEntries(meta).map(([tag, attrs]) => {
    const a = Object.entries(attrs).map(([k, v]) => `${k}="${escAttr(v)}"`).join(' ');
    return `<${tag} data-seo="1" ${a} />`;
  });
  tags.unshift(`<title>${escAttr(meta.title)}</title>`);
  if (meta.jsonLd) tags.push(`<script type="application/ld+json" data-seo="1">${safeJson(meta.jsonLd)}</script>`);
  return tags.join('\n    ');
};

export const applyHead = (meta) => {
  if (typeof document === 'undefined') return;
  document.title = meta.title;
  document.head.querySelectorAll('[data-seo="1"]').forEach((el) => el.remove());
  headEntries(meta).forEach(([tag, attrs]) => {
    const el = document.createElement(tag);
    el.setAttribute('data-seo', '1');
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    document.head.appendChild(el);
  });
  if (meta.jsonLd) {
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.setAttribute('data-seo', '1');
    s.textContent = JSON.stringify(meta.jsonLd);
    document.head.appendChild(s);
  }
};
