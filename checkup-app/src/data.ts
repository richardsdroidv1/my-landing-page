export type Answers = Record<string, string | string[] | number | boolean | undefined>;

export function getStr(a: Answers, k: string): string {
  const v = a[k];
  return typeof v === "string" ? v : "";
}
export function getArr(a: Answers, k: string): string[] {
  const v = a[k];
  return Array.isArray(v) ? (v as string[]) : [];
}
export function getNum(a: Answers, k: string): number {
  const v = a[k];
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}
export function getBool(a: Answers, k: string): boolean {
  return Boolean(a[k]);
}

export function isPartnered(a: Answers): boolean {
  const v = getStr(a, "q5");
  return (
    v === "Partnered or married (no kids at home)" ||
    v === "Partnered or married with kids" ||
    v === "Supporting aging parents (with or without partner/kids)"
  );
}
export function hasKids(a: Answers): boolean {
  const v = getStr(a, "q5");
  return (
    v === "Partnered or married with kids" ||
    v === "Single parent" ||
    v === "Supporting aging parents (with or without partner/kids)"
  );
}
export function hasMortgage(a: Answers): boolean {
  const v = getStr(a, "q23");
  return (
    v === "Own home — with a mortgage" ||
    v === "Own multiple properties (cottage, rental, etc.)"
  );
}
export function hasNonMortgageDebt(a: Answers): boolean {
  const arr = getArr(a, "q24");
  return arr.length > 0 && !(arr.length === 1 && arr[0] === "None");
}
export function usesAdvisorOrRobo(a: Answers): boolean {
  const v = getStr(a, "q25");
  return (
    v === "Robo-advisor (e.g., Wealthsimple, ModernAdvisor)" ||
    v === "Independent wealth management firm (fee-based / fiduciary)" ||
    v === "Big Five bank advisor or branch mutual funds" ||
    v === "Insurance company or commission-based advisor"
  );
}
export function usesHumanAdvisor(a: Answers): boolean {
  const v = getStr(a, "q25");
  return (
    v === "Independent wealth management firm (fee-based / fiduciary)" ||
    v === "Big Five bank advisor or branch mutual funds" ||
    v === "Insurance company or commission-based advisor"
  );
}
export function hasFundsOrAdvisor(a: Answers): boolean {
  const q27 = getStr(a, "q27");
  return (
    usesHumanAdvisor(a) ||
    q27 === "Bank mutual funds or actively managed funds (~1.0%–2.3% MER)" ||
    q27 === "Segregated funds or structured notes (~2.0%–3.0%+ MER)" ||
    q27 === "Not sure what my underlying fund MER is"
  );
}
export function hasOrConsideringPE(a: Answers): boolean {
  const v = getStr(a, "q28");
  return (
    v === "Considering or evaluating them" ||
    v === "Yes — a modest slice (<15% of portfolio)" ||
    v === "Yes — a significant slice (15%+ of portfolio)"
  );
}
export function hasDBPension(a: Answers): boolean {
  const v = getStr(a, "q38");
  return (
    v === "Defined Benefit (DB) pension (guaranteed lifetime monthly payout)" ||
    v === "Both DC and DB"
  );
}
export function hasCorp(a: Answers): boolean {
  const v = getStr(a, "q39");
  return v !== "" && v !== "No — skip Section 5";
}
export function showRetirementQs(a: Answers): boolean {
  const age = getNum(a, "q16_age");
  const runway = getStr(a, "q17");
  return (
    age >= 45 ||
    runway === "Already retired / financially independent" ||
    runway === "Within 1–3 years" ||
    runway === "4–10 years away"
  );
}

export type QuestionKind =
  | "single"
  | "multi"
  | "dollar"
  | "ages"
  | "debt_total"
  | "accounts_personal"
  | "accounts_partner"
  | "db_pension"
  | "corp_flows"
  | "corp_investments"
  | "text";

export interface QuestionDef {
  id: string;
  code: string;
  section: number;
  title: string;
  prompt: string;
  kind: QuestionKind;
  options?: string[];
  placeholder?: string;
  dataNote: string;
  source: string;
  chart?: "happiness" | "fees" | "swr";
  showWhen?: (a: Answers) => boolean;
}

export const SECTION_NAMES: Record<number, string> = {
  1: "Happiness, Time, Relationships & Spending",
  2: "Age, Income, Savings Rate & Debt",
  3: "Investing, Fees & Market Understanding",
  4: "Canadian Accounts & Tax",
  5: "Canadian Corporations & Private Businesses",
  6: "Drawdown, CPP/OAS, Annuities, Insurance & Estate",
};

export const QUESTIONS: QuestionDef[] = [
  // SECTION 1 (Q1-Q15)
  {
    id: "q1",
    code: "Q1",
    section: 1,
    title: "What Are You Optimizing For?",
    prompt: "When it comes to money and life right now, what are you actually optimizing for?",
    kind: "single",
    options: [
      "Freedom & time",
      "Peace of mind & simplicity",
      "A major transition (exit, retirement, scaling back)",
      "Smart, steady growth",
      "Leaving a meaningful legacy (relative to what we have, not a fixed dollar target)",
      "Not sure yet",
    ],
    dataNote: "Starting with life goals before portfolio mechanics prevents optimizing the wrong variable. Well-being research shows clarity on what money is for improves both financial follow-through and life satisfaction.",
    source: "Kahneman & Deaton (2010, PNAS) · Goal-framing & financial well-being literature",
  },
  {
    id: "q2",
    code: "Q2",
    section: 1,
    title: "Work If Money Were Handled",
    prompt: "If money were already completely handled tomorrow, what would you do with your current work?",
    kind: "single",
    options: [
      "Keep doing roughly what I do",
      "Cut back hours or delegate the parts I dislike",
      "Pivot to a passion project, volunteering, or something new",
      "Stop working right away",
      "Honestly haven't thought about it",
    ],
    dataNote: "Retirement transitions go far more smoothly when people retire TO meaningful structure, autonomy, and social connection rather than merely away from a job.",
    source: "Wang, Henkens & van Solinge (2011, American Psychologist)",
  },
  {
    id: "q3",
    code: "Q3",
    section: 1,
    title: "Day-to-Day Life Satisfaction",
    prompt: "How does your day-to-day life feel overall right now?",
    kind: "single",
    options: [
      "Genuinely great — energized and content",
      "Pretty good, with a few stress pockets",
      "Fine on paper, but stretched or coasting",
      "Stressed, burned out, or stuck",
    ],
    dataNote: "Doubling household income raises emotional well-being by only about 0.1 standard deviations — meaningful early on, modest once basic needs are comfortably met.",
    source: "Killingsworth, Kahneman & Mellers (2023, PNAS)",
    chart: "happiness",
  },
  {
    id: "q4",
    code: "Q4",
    section: 1,
    title: "Time & Mental Bandwidth",
    prompt: "How does your typical week feel when it comes to free time and mental bandwidth?",
    kind: "single",
    options: [
      "Plenty of breathing room",
      "Busy, mostly manageable",
      "Consistently time-poor",
      "Completely maxed out",
    ],
    dataNote: "Spending money to buy back time — outsourcing disliked chores or administrative friction — reliably boosts life satisfaction more than material purchases.",
    source: "Whillans, Dunn, Smeets, Bekkers & Norton (2017, PNAS)",
  },
  {
    id: "q5",
    code: "Q5",
    section: 1,
    title: "Household Structure",
    prompt: "Which best describes your household right now?",
    kind: "single",
    options: [
      "Single (no dependents)",
      "Partnered or married (no kids at home)",
      "Partnered or married with kids",
      "Single parent",
      "Supporting aging parents (with or without partner/kids)",
    ],
    dataNote: "Across 85+ years of longitudinal data, the quality of close relationships is the single strongest predictor of long-term health and happiness — far stronger than net worth.",
    source: "Harvard Study of Adult Development (Waldinger & Schulz, 2023)",
  },
  {
    id: "q6",
    code: "Q6",
    section: 1,
    title: "Partner Money Alignment",
    prompt: "How aligned are you and your partner on spending, saving, and what a good life looks like?",
    kind: "single",
    options: [
      "Very aligned — we talk openly and want similar things",
      "Mostly aligned, with a few friction points",
      "One of us handles it and we rarely discuss it",
      "Often out of sync or tense",
    ],
    dataNote: "Financial disagreements are one of the strongest predictors of relationship strain — not because of dollar amounts, but because money proxies for security, freedom, and values.",
    source: "Dew, Britt & Huston (2012, Family Relations)",
    showWhen: isPartnered,
  },
  {
    id: "q7",
    code: "Q7",
    section: 1,
    title: "6-Month Continuity Readiness",
    prompt: "If you were suddenly unavailable for six months, could your partner easily find your accounts, know who to call, and understand the plan?",
    kind: "single",
    options: [
      "Yes — everything is documented and shared",
      "Mostly — they'd figure it out with some digging",
      "Probably not — most of it lives in my head",
      "No — they'd be starting from scratch",
    ],
    dataNote: "In most households, one partner manages the financial architecture. A simple two-page 'in case of emergency' map prevents avoidable stress and costly mistakes during a crisis. Longer-term continuity matters too: plan for the partner who manages the money eventually being unable to, permanently or through cognitive decline, not just a 6-month temporary absence.",
    source: "FP Canada · Household financial continuity best practices",
    showWhen: isPartnered,
  },
  {
    id: "q8",
    code: "Q8",
    section: 1,
    title: "Talking to Kids About Money",
    prompt: "How do you approach talking about money and investing with your kids?",
    kind: "single",
    options: [
      "Open about principles (saving, compounding, trade-offs) without sharing exact dollar figures",
      "Open about both principles and rough family numbers",
      "Occasional conversations when it comes up",
      "We haven't really talked about it yet",
    ],
    dataNote: "Teaching principles — trade-offs, compounding, delayed gratification, and generosity — builds lasting financial capability without needing to disclose exact net-worth figures too early.",
    source: "Shim et al. (2010, Journal of Youth and Adolescence)",
    showWhen: hasKids,
  },
  {
    id: "q9",
    code: "Q9",
    section: 1,
    title: "Spending Awareness",
    prompt: "Do you know roughly how much your household actually spends in a year (after tax)?",
    kind: "single",
    options: [
      "Yes — within ~10%",
      "Rough ballpark (within ~25%)",
      "Not really — I'd be guessing",
    ],
    dataNote: "Knowing your real after-tax annual spending is the single most important input in any financial plan — far more impactful than squeezing an extra 0.5% out of a portfolio.",
    source: "Blanchett (2014, Journal of Financial Planning)",
  },
  {
    id: "q10",
    code: "Q10",
    section: 1,
    title: "After-Tax 'Enough' Spending",
    prompt: "Roughly what annual after-tax spending feels like a good life for your household?",
    kind: "dollar",
    placeholder: "e.g., 100000",
    dataNote: "Your after-tax spending target drives the entire plan — not your neighbours' lifestyle or arbitrary benchmarks. Zero judgment: this number simply anchors your after-tax savings target.",
    source: "Consumption-smoothing lifecycle theory (Modigliani & Brumberg, 1954)",
  },
  {
    id: "q11",
    code: "Q11",
    section: 1,
    title: "Spending That Brings Lasting Satisfaction",
    prompt: "When you spend extra money, what actually brings you the most lasting satisfaction?",
    kind: "multi",
    options: [
      "Experiences & travel with people I love",
      "Buying back time (outsourcing chores, convenience)",
      "Health, fitness & learning",
      "Helping family or giving to causes",
      "Upgrading home, vehicles, or gear",
      "Not sure — extra spending often just creates more work to manage",
    ],
    dataNote: "Experiences, time-saving purchases, and prosocial giving deliver far more durable happiness than accumulating physical stuff, which adapts quickly and adds maintenance overhead.",
    source: "Dunn, Gilbert & Wilson (2011, Journal of Consumer Psychology) · Whillans (2017)",
  },
  {
    id: "q12",
    code: "Q12",
    section: 1,
    title: "Spending Flexibility in a 30% Drop",
    prompt: "If your income dropped or markets fell 30% tomorrow, how easily could you trim your annual spending for a year or two?",
    kind: "single",
    options: [
      "Easily (could trim 20%+ without hurting quality of life)",
      "Modestly (could trim ~10%–15%)",
      "Tight (most spending is fixed commitments)",
      "Not sure",
    ],
    dataNote: "Modest spending flexibility in down markets is one of the strongest buffers against sequence-of-returns risk — often raising safe lifetime withdrawal rates by 0.5% to 1.0%+.",
    source: "Guyton & Klinger (2006, Journal of Financial Planning)",
  },
  {
    id: "q13",
    code: "Q13",
    section: 1,
    title: "Spending Instinct",
    prompt: "Which feels closer to your natural instinct with money?",
    kind: "single",
    options: [
      "Natural saver — sometimes hard to give myself permission to spend",
      "Balanced — save steadily and enjoy spending",
      "Natural spender — hard to leave cash unspent",
      "Depends on the category",
    ],
    dataNote: "Many disciplined savers struggle to shift from accumulating to spending in retirement — leaving meaningful life experiences on the table long after their plan is secure.",
    source: "Rick, Cryder & Loewenstein (2008, Journal of Consumer Research)",
  },
  {
    id: "q14",
    code: "Q14",
    section: 1,
    title: "Income-Doubling Intuition Check",
    prompt: "If your household income doubled tomorrow, how much happier do you think you'd be a year from now?",
    kind: "single",
    options: [
      "Barely different",
      "Slightly happier",
      "Significantly happier",
      "Completely life-changing",
    ],
    dataNote: "People consistently overestimate how much a higher income will raise day-to-day happiness — a bias called 'focusing illusion' — while underestimating the value of time and autonomy.",
    source: "Kahneman, Krueger, Schkade, Schwarz & Stone (2006, Science)",
  },
  {
    id: "q15",
    code: "Q15",
    section: 1,
    title: "Biggest Decisions in the Next 1–3 Years",
    prompt: "Which financial or life decisions are on your radar in the next 1–3 years?",
    kind: "multi",
    options: [
      "Selling a business or stepping back from work",
      "Retiring or starting portfolio withdrawals",
      "Buying, renovating, or downsizing a home",
      "Paying down debt vs. investing",
      "Switching advisors or simplifying accounts",
      "Helping kids (school, home, gifting)",
      "Estate, wills, or tax-structure cleanup",
      "None — mostly steady state",
    ],
    dataNote: "Major transition windows (business exit, retirement, advisor switch, estate cleanup) are where tax and structural mistakes are most expensive — and easiest to prevent in advance.",
    source: "Kitces & Pfau · Retirement & exit transition planning research",
  },

  // SECTION 2 (Q16-Q24b)
  {
    id: "q16",
    code: "Q16",
    section: 2,
    title: "Age (You & Partner)",
    prompt: "What is your current age (and your partner's age, if applicable)?",
    kind: "ages",
    dataNote: "Age drives your TFSA contribution history, CPP/OAS timing horizon, RRSP/RRIF conversion timeline (age 71), and expected investment compounding horizon.",
    source: "Service Canada CPP/OAS rules · Income Tax Act (Canada) s. 146",
  },
  {
    id: "q17",
    code: "Q17",
    section: 2,
    title: "Work / Exit Runway",
    prompt: "How far away are you from stepping back from full-time work (or exiting your business)?",
    kind: "single",
    options: [
      "Already retired / financially independent",
      "Within 1–3 years",
      "4–10 years away",
      "10+ years away",
      "Don't plan to fully stop working",
    ],
    dataNote: "The 5 years before and after stepping back from work ('retirement red zone') carry the highest sequence-of-returns and tax-planning leverage.",
    source: "Pfau (2018, Retirement Planning Guidebook)",
  },
  {
    id: "q18",
    code: "Q18",
    section: 2,
    title: "Typical 3-Year Personal Household Income",
    prompt: "Over the last 3 years, what has been your typical annual personal household pre-tax income (T4 salary, bonuses, personal dividends — excluding retained corporate earnings)?",
    kind: "dollar",
    placeholder: "e.g., 160000",
    dataNote: "Your personal marginal tax bracket determines whether RRSP contributions, TFSA contributions, or corporate retention delivers the highest after-tax wealth.",
    source: "CRA Federal & Provincial Marginal Tax Brackets (2026)",
  },
  {
    id: "q19",
    code: "Q19",
    section: 2,
    title: "Past Career Pensionable Earnings (Since ~Age 25)",
    prompt: "Since roughly age 25, how consistently have you earned at or above the CPP maximum pensionable earnings (YMPE — roughly $60k–$73k in today's dollars)?",
    kind: "single",
    options: [
      "Almost every year (near maximum CPP)",
      "About two-thirds to three-quarters of years",
      "Half of years or less (early retirement, career breaks, or dividend-only corp pay)",
      "Not sure",
    ],
    dataNote: "CPP calculates your benefit using your best ~39 years between ages 18 and 65 (after the 17% general dropout). Dividend-only business owners and early retirees often overestimate their future CPP.",
    source: "Canada Pension Plan Act · Office of the Chief Actuary",
  },
  {
    id: "q20",
    code: "Q20",
    section: 2,
    title: "Expected Future Personal Earnings Trend",
    prompt: "Over the next 5 years, how do you expect your personal earned income to trend?",
    kind: "single",
    options: [
      "Rising significantly",
      "Roughly steady with inflation",
      "Stepping down / winding down",
      "Variable or unpredictable",
    ],
    dataNote: "Expecting lower personal income in the next few years creates valuable low-bracket windows for RRSP meltdowns, capital-gains realization, or RDTOH dividend flushes.",
    source: "Canadian lifetime tax-smoothing literature · FP Canada",
  },
  {
    id: "q21",
    code: "Q21",
    section: 2,
    title: "Annual Dollars Saved Strictly for Future Income",
    prompt: "Roughly how many dollars per year is your household adding to long-term investments (personal + corporate surplus, excluding mortgage principal)?",
    kind: "dollar",
    placeholder: "e.g., 35000",
    dataNote: "Your annual savings dollars — combined with your spending target — determine your timeline to financial independence far more reliably than chasing hot investments.",
    source: "Vanguard Research · Savings rate vs. return sensitivity analysis",
  },
  {
    id: "q22",
    code: "Q22",
    section: 2,
    title: "Real-World Resilience in a Downturn",
    prompt: "If you lost your main income or markets fell 30% for 18 months, how would your household handle it?",
    kind: "single",
    options: [
      "Comfortably (cash buffer, low fixed costs, or multiple income streams)",
      "Manageable with temporary cuts",
      "Tight — might have to sell investments at a loss or borrow",
      "Would be a major crisis",
    ],
    dataNote: "Being forced to sell equities during a prolonged downturn is the single fastest way to turn a temporary market drop into a permanent wealth loss.",
    source: "Estrada (2009) · Sequence-of-returns & liquidity buffer research",
  },
  {
    id: "q23",
    code: "Q23",
    section: 2,
    title: "Housing Situation",
    prompt: "What's your current housing setup?",
    kind: "single",
    options: [
      "Own home — mortgage-free",
      "Own home — with a mortgage",
      "Renting",
      "Own multiple properties (cottage, rental, etc.)",
    ],
    dataNote: "Owning vs. renting is not inherently superior either way — the math hinges on unrecoverable costs (property tax, maintenance, mortgage interest, opportunity cost of equity) vs. rent.",
    source: "Potvin & Felix (2020) · 5% Rule & Canadian housing economics",
  },
  {
    id: "q23b",
    code: "Q23b",
    section: 2,
    title: "Mortgage Balance & Comfort",
    prompt: "How does your mortgage feel right now?",
    kind: "single",
    options: [
      "Small / comfortable (<30% of home value, low stress)",
      "Manageable — steady payoff plan",
      "Heavy — renewal rates or monthly payments feel tight",
      "Debating paying it off faster vs. investing",
    ],
    dataNote: "Paying down a non-deductible mortgage gives a guaranteed after-tax return equal to your mortgage rate — which is hard to beat with bonds, though equities carry higher expected long-term returns with volatility.",
    source: "Canadian mortgage vs. investing after-tax hurdle rate math",
    showWhen: hasMortgage,
  },
  {
    id: "q24",
    code: "Q24",
    section: 2,
    title: "Non-Mortgage Loans",
    prompt: "Do you carry any non-mortgage debt?",
    kind: "multi",
    options: [
      "None",
      "Credit cards carried month-to-month",
      "Line of credit (personal or HELOC)",
      "Vehicle or equipment loans",
      "Investment loan (margin / Smith Manoeuvre)",
      "Business or shareholder loan",
    ],
    dataNote: "High-interest consumer debt (7%–22%+) is a guaranteed negative return; paying it off first beats virtually any risk-adjusted investment. Shareholder loans also carry strict CRA 1-year inclusion rules (ITA s. 15(2)).",
    source: "Income Tax Act (Canada) s. 15(2) · Household debt & wealth literature",
  },
  {
    id: "q24b",
    code: "Q24b",
    section: 2,
    title: "Combined Non-Mortgage Debt Total",
    prompt: "Roughly what is your combined non-mortgage debt balance, and how does the interest rate feel?",
    kind: "debt_total",
    placeholder: "e.g., 25000",
    dataNote: "Listing the exact balance and interest-rate tier makes it easy to rank debt payoff against TFSA/RRSP contributions in your action plan.",
    source: "After-tax hurdle rate comparison",
    showWhen: hasNonMortgageDebt,
  },

  // SECTION 3 (Q25-Q33)
  {
    id: "q25",
    code: "Q25",
    section: 3,
    title: "Where Your Investments Live",
    prompt: "Where are most of your long-term investments held right now?",
    kind: "single",
    options: [
      "Self-directed online brokerage (DIY ETFs/stocks)",
      "Robo-advisor (e.g., Wealthsimple, ModernAdvisor)",
      "Independent wealth management firm (fee-based / fiduciary)",
      "Big Five bank advisor or branch mutual funds",
      "Insurance company or commission-based advisor",
      "Mostly cash / GICs / savings accounts",
    ],
    dataNote: "In Canada, bank-branch mutual funds average ~1.8%–2.2% in annual fees, whereas broad all-in-one index ETFs cost ~0.20%–0.25% — a gap that compounds massively over decades.",
    source: "Morningstar Global Investor Experience Study (Canada)",
  },
  {
    id: "q26",
    code: "Q26",
    section: 3,
    title: "Advisor / Firm Annual Fee",
    prompt: "Roughly what annual percentage fee do you pay your advisor or wealth firm (separate from underlying fund MERs)?",
    kind: "single",
    options: [
      "0% / nothing (they don't charge me a fee)",
      "Under 0.50%",
      "0.50% – 1.00%",
      "1.00% – 1.50%",
      "Over 1.50%",
      "Not sure — assume typical (~1% advisor fee, or ~2% all-in at a bank)",
    ],
    dataNote: "When a bank or commission advisor says 'we don't charge a fee,' compensation is usually embedded inside a ~2% fund MER via trailing commissions. Knowing your all-in dollar cost is step one.",
    source: "CSA Client-Focused Reforms & CRM2 Fee Disclosure Rules",
    chart: "fees",
    showWhen: usesAdvisorOrRobo,
  },
  {
    id: "q26b",
    code: "Q26b",
    section: 3,
    title: "Advisor Relationship Health Check",
    prompt: "Which best describes your advisor relationship and what you get for that fee?",
    kind: "single",
    options: [
      "We have a written financial plan and they check in proactively on life changes.",
      "Portfolio management only — I hear from them once or twice a year.",
      "Mostly picking funds/stocks and an annual check-in",
      "Not sure how they're paid or what they actually do for us.",
    ],
    dataNote: "A common trap is paying full-service fees for an advisor who parks the money and goes quiet after onboarding. Research shows the real value of good advice isn't stock-picking — it's a written plan, lifetime tax optimization, withdrawal sequencing, behavioural coaching, and proactive check-ins when life changes.",
    source: "Vanguard Advisor's Alpha (2022) · Kinniry et al. · CSA Client-Focused Reforms",
    showWhen: usesHumanAdvisor,
  },
  {
    id: "q27",
    code: "Q27",
    section: 3,
    title: "What You Hold & Underlying Fund MER",
    prompt: "What do you mainly hold inside your accounts, and roughly what is the underlying fund fee (MER)?",
    kind: "single",
    options: [
      "All-in-one / broad index ETFs (~0.05%–0.25% MER)",
      "Mix of index ETFs and individual stocks",
      "Bank mutual funds or actively managed funds (~1.0%–2.3% MER)",
      "Segregated funds or structured notes (~2.0%–3.0%+ MER)",
      "Mostly GICs, HISAs, or cash",
      "Not sure what my underlying fund MER is",
    ],
    dataNote: "Fees are the single most reliable predictor of future fund performance: lower-cost funds consistently outperform higher-cost peers across every asset class and time horizon.",
    source: "Sharpe (1991, Financial Analysts Journal) · Morningstar Fee Study",
    chart: "fees",
  },
  {
    id: "q27b",
    code: "Q27b",
    section: 3,
    title: "Front-End, DSC, or Withdrawal Fees",
    prompt: "Are any of your holdings subject to front-end loads, deferred sales charges (DSC), or exit/redemption fees?",
    kind: "single",
    options: [
      "No",
      "Yes — some funds have exit penalties",
      "Not sure",
    ],
    dataNote: "Although Canada banned new DSC mutual fund sales in 2022, legacy DSC schedules and segregated-fund redemption penalties can still apply — check your free annual 10% withdrawal allowance before moving.",
    source: "Canadian Securities Administrators (CSA) DSC Ban (2022)",
    showWhen: hasFundsOrAdvisor,
  },
  {
    id: "q28",
    code: "Q28",
    section: 3,
    title: "Private Equity, Private Credit & Alternatives",
    prompt: "Do you currently hold—or are you considering or evaluating—private equity, private credit, hedge funds, or private REITs?",
    kind: "single",
    options: [
      "No — sticking to public markets",
      "Considering or evaluating them",
      "Yes — a modest slice (<15% of portfolio)",
      "Yes — a significant slice (15%+ of portfolio)",
    ],
    dataNote: "Private-market funds carry higher fees, multi-year illiquidity, and redemption gates. Academic studies find average net-of-fee returns broadly track leveraged public small-cap equities once risk is adjusted.",
    source: "Phalippou (2020, Journal of Investing) · Kaplan & Schoar (2005)",
  },
  {
    id: "q28b",
    code: "Q28b",
    section: 3,
    title: "Understanding Private Market Mechanics",
    prompt: "How familiar are you with redemption gating, smoothed valuations (appraisal lag), and how IRR differs from time-weighted returns?",
    kind: "single",
    options: [
      "Very familiar — I've stress-tested fees, liquidity, and leverage",
      "Somewhat familiar",
      "Not really — mostly saw historical return charts",
    ],
    dataNote: "Private funds often appear less volatile only because they aren't priced daily ('volatility laundering'), and headline IRR can overstate actual investor wealth creation compared to time-weighted returns.",
    source: "Asness (2019, AQR) · Phalippou (2020)",
    showWhen: hasOrConsideringPE,
  },
  {
    id: "q29",
    code: "Q29",
    section: 3,
    title: "Individual Stocks & Active Funds",
    prompt: "What share of your equity portfolio is in individual stocks or actively managed stock-picking funds?",
    kind: "single",
    options: [
      "0%–5% (virtually all broad index funds)",
      "5%–25% (core index + small satellite)",
      "25%–75%",
      "75%–100% (mostly individual stocks or active funds)",
    ],
    dataNote: "Over 10–15 years, roughly 90%+ of actively managed Canadian equity funds trail their index benchmark, and the majority of individual stocks underperform short-term T-bills over their lifetime.",
    source: "S&P SPIVA Canada Scorecard · Bessembinder (2018, Journal of Financial Economics)",
  },
  {
    id: "q30",
    code: "Q30",
    section: 3,
    title: "Trading & Portfolio Tinkering Frequency",
    prompt: "How often do you buy, sell, or tweak your holdings based on market news or forecasts?",
    kind: "single",
    options: [
      "Almost never — automated contributions & rare rebalancing",
      "A few times a year",
      "Monthly or whenever headlines look scary/exciting",
      "Frequently (weekly+)",
    ],
    dataNote: "In a landmark study of 66,000+ household brokerage accounts, the most active retail traders underperformed the market by roughly 6.5% per year due to timing errors and friction.",
    source: "Barber & Odean (2000, Journal of Finance)",
  },
  {
    id: "q31",
    code: "Q31",
    section: 3,
    title: "Geographic Diversification",
    prompt: "Roughly how is your stock portfolio split across Canada, the US, and international markets?",
    kind: "single",
    options: [
      "Globally diversified (~20%–35% Canada, rest US + International)",
      "Heavy Canada home bias (50%+ Canadian stocks)",
      "Almost all US stocks (S&P 500 / Nasdaq)",
      "Not sure",
    ],
    dataNote: "Canada is ~3% of global market cap. Holding ~25%–35% Canadian equity reduces tax and currency friction while still capturing global diversification; 100% single-country bets raise long-term sequence risk.",
    source: "Anarkulova, Cederburg & O'Doherty (2022, JFE) · Vanguard Canada Home Bias Research",
  },
  {
    id: "q32a",
    code: "Q32a",
    section: 3,
    title: "Actual Stock / Bond / Cash Mix",
    prompt: "Across all your investable assets, roughly what is your current mix of stocks vs. bonds/GICs/cash?",
    kind: "single",
    options: [
      "90%–100% stocks (e.g., VEQT/XEQT)",
      "70%–85% stocks (e.g., VGRO/XGRO)",
      "50%–65% stocks (e.g., VBAL/XBAL)",
      "Under 50% stocks (heavy bonds/GICs/cash)",
      "Not sure",
    ],
    dataNote: "Your stock/bond mix is the primary driver of both long-term real growth and short-term drawdowns. The right mix balances your need, ability, and willingness to take risk.",
    source: "Brinson, Hood & Beebower (1986) · Swedroe & Balaban",
  },
  {
    id: "q32b",
    code: "Q32b",
    section: 3,
    title: "Reaction to a 35% Market Drop",
    prompt: "If your portfolio dropped 35% over six months and headlines stayed grim, what would you honestly do?",
    kind: "single",
    options: [
      "Stay the course (or buy more)",
      "Feel nervous, check less often, and hold",
      "Probably move some to cash to stop the bleeding",
      "Sell most of it until things feel safe",
    ],
    dataNote: "A portfolio you can stick with through a 35% drop beats an aggressive portfolio you panic-sell at the bottom. Matching Q32a (your mix) to Q32b (your real tolerance) prevents costly behavioural errors.",
    source: "Dalbar / Morningstar Mind the Gap Studies",
  },
  {
    id: "q32c",
    code: "Q32c",
    section: 3,
    title: "Risk Capacity — What Your Finances Can Absorb",
    prompt: "Which of these financial 'capacity' pillars do you currently have in place?",
    kind: "multi",
    options: [
      "3–6+ months of emergency cash buffer",
      "Stable income or a pension floor",
      "No withdrawal of more than 10% of the portfolio planned in the next 5 years",
      "Low or flexible spending / withdrawal rate",
      "Adequate life and disability insurance coverage",
      "None / not sure",
    ],
    dataNote: "Risk capacity is what your finances can absorb — your timeline, income stability, cash buffer, withdrawal needs, and insurance. Risk tolerance (Q32b) is what your nerves can handle. Feeling calm in a 35% drop doesn't mean your plan can afford one: someone with high tolerance but low capacity (say, a big withdrawal or job loss looming) can be forced to sell at the bottom. The right stock/bond mix respects whichever of the two is lower.",
    source: "FP Canada risk profiling guidance (capacity vs. tolerance) · The Loonie Doctor — risk capacity, tolerance & asset allocation",
  },
  {
    id: "q33",
    code: "Q33",
    section: 3,
    title: "Dividends vs. Total Return",
    prompt: "How do you view dividend-paying stocks compared to total-return index funds?",
    kind: "single",
    options: [
      "Dividends are just one piece of total return (dividends + capital growth)",
      "I prefer dividends for income, though I know share price adjusts",
      "I focus heavily on high-yield dividend stocks so I never have to sell shares",
      "Not sure",
    ],
    dataNote: "A $1 dividend reduces the share price by $1. Focusing purely on dividend yield cuts diversification roughly in half and can create unnecessary tax drag in non-registered or corporate accounts.",
    source: "Miller & Modigliani (1961, Journal of Business) · Hartzmark & Solomon (2019, Journal of Finance)",
  },

  // SECTION 4 (Q34-Q38b)
  {
    id: "q34",
    code: "Q34",
    section: 4,
    title: "Registered Accounts Shortcut",
    prompt: "Have you (and your partner, if applicable) maxed out all available TFSA and RRSP contribution room?",
    kind: "single",
    options: [
      "Yes — both TFSA and RRSP are maxed",
      "TFSA is maxed, RRSP has room",
      "RRSP is maxed, TFSA has room",
      "Neither is maxed yet",
      "Not sure",
    ],
    dataNote: "Maxing TFSA and RRSP room shelters decades of compounding from annual tax drag — worth tens to hundreds of thousands of extra after-tax dollars over a lifetime.",
    source: "Income Tax Act (Canada) s. 146 & s. 146.2",
  },
  {
    id: "q35a",
    code: "Q35a",
    section: 4,
    title: "Your Personal Account Balances",
    prompt: "Roughly what are your current personal account balances? (Leave blank or 0 if none; if you hold Personal Non-Registered investments, add your Book Value / ACB if known.)",
    kind: "accounts_personal",
    dataNote: "A dollar in a TFSA is 100% spendable after tax, whereas a dollar in an RRSP carries embedded future income tax, and a non-registered dollar carries capital gains tax on growth above your Adjusted Cost Base (ACB).",
    source: "CRA Capital Gains & ACB Tracking Rules (ITA s. 40, s. 53)",
  },
  {
    id: "q35b",
    code: "Q35b",
    section: 4,
    title: "Partner's Personal Account Balances",
    prompt: "Roughly what are your partner's current personal account balances?",
    kind: "accounts_partner",
    dataNote: "Splitting retirement income evenly between two spouses (via RRIF pension splitting after 65, CPP sharing, and balanced TFSAs) dramatically lowers lifetime household tax rates.",
    source: "Income Tax Act (Canada) s. 60.03 (Pension Income Splitting)",
    showWhen: isPartnered,
  },
  {
    id: "q36",
    code: "Q36",
    section: 4,
    title: "TFSA vs. RRSP Priority",
    prompt: "When you have extra savings, how do you decide between TFSA, RRSP, and non-registered accounts?",
    kind: "single",
    options: [
      "Match to my marginal tax bracket now vs. expected bracket in retirement",
      "Always TFSA first",
      "Always RRSP first",
      "Invest in non-registered even with unused TFSA/RRSP room",
      "Not sure",
    ],
    dataNote: "When your marginal tax rate is higher today than in retirement (and you reinvest the refund), RRSP beats TFSA; when your rate is lower today (or equal), TFSA matches or beats RRSP with full flexibility.",
    source: "Retail Investor / PWL Capital RRSP vs. TFSA After-Tax Equivalence",
  },
  {
    id: "q37",
    code: "Q37",
    section: 4,
    title: "RESP & FHSA Usage",
    prompt: "If eligible, are you using an RESP (for kids' education) or FHSA (first home)?",
    kind: "single",
    options: [
      "Using and capturing full grants/room",
      "Eligible but haven't maximized yet",
      "Not applicable to my household",
    ],
    dataNote: "The Canada Education Savings Grant (CESG) adds an instant 20% match (up to $500/yr, $7,200 lifetime per child), and the FHSA combines RRSP-like deductions with TFSA-like tax-free withdrawals.",
    source: "ESDC CESG Program · Income Tax Act s. 146.6 (FHSA)",
  },
  {
    id: "q38",
    code: "Q38",
    section: 4,
    title: "Workplace Pensions",
    prompt: "Do you (or your partner) have a workplace pension?",
    kind: "single",
    options: [
      "No workplace pension",
      "Defined Contribution (DC) pension or group RRSP with employer match",
      "Defined Benefit (DB) pension (guaranteed lifetime monthly payout)",
      "Both DC and DB",
    ],
    dataNote: "An inflation-indexed Defined Benefit pension acts like a huge bond/annuity floor — allowing many DB pensioners to comfortably hold more equities in their personal portfolio.",
    source: "Milevsky & Macqueen · Pensionize Your Nest Egg",
  },
  {
    id: "q38b",
    code: "Q38b",
    section: 4,
    title: "DB Pension Details",
    prompt: "Share a rough estimate of your household's annual Defined Benefit pension payout, expected start age, and inflation indexing.",
    kind: "db_pension",
    dataNote: "Factoring your DB pension directly into your after-tax target prevents over-saving and shows how much of your core spending is already covered for life.",
    source: "Canadian DB Pension & Longevity Planning",
    showWhen: hasDBPension,
  },

  // SECTION 5 (Q39-Q45)
  {
    id: "q39",
    code: "Q39",
    section: 5,
    title: "Corporate Structure",
    prompt: "Do you own a Canadian private corporation (OpCo, HoldCo, or professional corporation)?",
    kind: "single",
    options: [
      "No — skip Section 5",
      "Yes — single operating corporation (OpCo)",
      "Yes — OpCo + Holding Company (HoldCo)",
      "Yes — HoldCo only (already sold or wound down OpCo)",
    ],
    dataNote: "Canadian private corporations offer tax deferral on active business income (~12.2% small-business rate in Ontario), but passive investment income faces ~50%+ initial tax and strict integration rules.",
    source: "Income Tax Act (Canada) s. 125 & s. 129 (RDTOH)",
  },
  {
    id: "q40",
    code: "Q40",
    section: 5,
    title: "Typical-Year Corporate Cash Flows (You & Spouse)",
    prompt: "In a typical year, roughly how much flows as retained corporate surplus, personal dividends, and salary/bonuses?",
    kind: "corp_flows",
    dataNote: "Balancing T4 salary (which creates RRSP and CPP room) against dividends (which flush refundable RDTOH and tax-free CDA) is one of the highest-value annual decisions for Canadian business owners.",
    source: "PWL Capital · Optimal Compensation for Canadian Business Owners",
    showWhen: hasCorp,
  },
  {
    id: "q41",
    code: "Q41",
    section: 5,
    title: "OpCo & HoldCo Investments (Separate) + Franchisor Balances",
    prompt: "Roughly what are your current investment balances and Book Value / ACB inside OpCo and HoldCo?",
    kind: "corp_investments",
    dataNote: "Keeping passive investments inside an OpCo can disqualify your business from the $1.25M+ Lifetime Capital Gains Exemption (LCGE) if non-active assets exceed 10% at sale or 50% over the prior 24 months.",
    source: "Income Tax Act (Canada) s. 110.6 (QSBC Share Rules)",
    showWhen: hasCorp,
  },
  {
    id: "q42",
    code: "Q42",
    section: 5,
    title: "Notional Accounts & Corporate Reality Check",
    prompt: "How familiar are you with your corporation's notional tax accounts (ERDTOH, NERDTOH, CDA, GRIP) and passive-income rules?",
    kind: "single",
    options: [
      "Track them closely with my CPA every year",
      "Heard of them, rely on my accountant",
      "Never heard of them",
    ],
    dataNote: "Passive corporate income is taxed ~50%+ upfront (partially refundable via RDTOH when dividends are paid), while realized capital gains create a tax-free Capital Dividend Account (CDA). Note also: a HoldCo is NOT bulletproof legal separation, adds ~$2k–$5k/yr in accounting overhead, and requires careful planning for LCGE purification.",
    source: "Income Tax Act (Canada) s. 89 (CDA/GRIP), s. 129 (RDTOH) & s. 125(5.1) (Passive Income Grind)",
    showWhen: hasCorp,
  },
  {
    id: "q43",
    code: "Q43",
    section: 5,
    title: "Corporate Pay vs. Passive Investing",
    prompt: "How do you balance paying yourself salary (creating RRSP/CPP room) vs. dividends vs. leaving money invested inside the corp?",
    kind: "single",
    options: [
      "Strategic mix — salary to max RRSP/CPP + dividends to flush RDTOH/CDA",
      "Dividends only",
      "Leave almost everything inside the corp to defer personal tax",
      "Not sure — just follow whatever my accountant did last year",
    ],
    dataNote: "Paying dividends only forfeits RRSP and CPP room; investing exclusively in a corp often trails maxing RRSP/TFSA first because of ~50% initial passive tax and the $50k small-business deduction grind.",
    source: "Felix & Park (PWL Capital) · Corporate Investing vs. RRSP/TFSA",
    showWhen: hasCorp,
  },
  {
    id: "q44",
    code: "Q44",
    section: 5,
    title: "Share Ownership",
    prompt: "Who currently owns shares in your operating or holding company?",
    kind: "multi",
    options: [
      "Me personally",
      "My spouse",
      "A family trust",
      "A holding company (HoldCo)",
      "Business partner(s)",
      "Not sure of the exact share structure",
    ],
    dataNote: "Share structure governs TOSI (Tax on Split Income) rules, LCGE multiplication across family members, and whether a future buyer can purchase shares tax-free.",
    source: "Income Tax Act (Canada) s. 120.4 (TOSI) & s. 110.6",
    showWhen: hasCorp,
  },
  {
    id: "q45",
    code: "Q45",
    section: 5,
    title: "Post-Exit HoldCo & LCGE Plan",
    prompt: "If you sell or wind down your operating business, what is your plan for the Lifetime Capital Gains Exemption (LCGE) and your corporate investments?",
    kind: "single",
    options: [
      "Plan to purify OpCo for LCGE ($1.25M+ per qualifying shareholder) and keep personal/HoldCo separate",
      "Hybrid: Wind down or move capital into OpCo to maximize LCGE, and keep leftover investments in a HoldCo",
      "Expect an asset sale (no LCGE) and invest proceeds inside the corp",
      "Already exited — managing investments inside HoldCo",
      "Haven't mapped out an exit or purification plan yet",
    ],
    dataNote: "LCGE purification requires a 24-month holding-period test (>50% active assets throughout the 24 months, >90% at sale). Starting purification at least 2–3 years before a sale can save $250k–$330k+ in tax per qualifying shareholder.",
    source: "Income Tax Act (Canada) s. 110.6 (2024–2026 $1.25M LCGE rules)",
    showWhen: hasCorp,
  },

  // SECTION 6 (Q46-Q52)
  {
    id: "q46",
    code: "Q46",
    section: 6,
    title: "CPP & OAS Timing",
    prompt: "When do you plan to start CPP and OAS?",
    kind: "single",
    options: [
      "Delay both to age 70 (for +42% CPP and +36% OAS inflation-indexed income)",
      "Start around age 65",
      "Take CPP early (age 60–64)",
      "Haven't decided yet",
    ],
    dataNote: "Delaying CPP from 60 to 70 more than doubles monthly lifetime inflation-indexed income (+122%) and outperforms self-investing for most healthy Canadians — and you can't buy a private CPI-indexed life annuity in Canada. The catch is how people judge the wait: many anchor on life expectancy at birth (~82) and underestimate how long they are likely to live once they have already reached 65. Conditional life expectancy is longer, because the years already survived no longer count against you. Per FP Canada's survival table for a 65-year-old: a 50% chance of reaching 89 (man), 91 (woman), or 94 for at least one member of a male/female couple; a 25% chance of reaching 94 (man), 96 (woman), or 98 (couple); and a 10% chance of reaching 98 (man), 100 (woman), or 101 (couple). The CIA/SOA study on the CPP take-up decision adds that only about one-fifth of female and one-quarter of male CPP recipients die before 80. So a \"breakeven around 82\" comparison understates the longevity-insurance value of delaying: CPP at 70 is a guaranteed, inflation-indexed cheque that keeps paying through the long life you might actually live. (Real exceptions still apply: genuinely poor health, no funds to bridge the gap, GIS eligibility, or OAS clawback.)",
    source: "FP Canada & Institute of Financial Planning, 2026 Projection Assumption Guidelines (Probability of Survival table, Canadian Institute of Actuaries CPM2014) · Canadian Institute of Actuaries / Society of Actuaries (2020, The CPP Take-Up Decision) · MacDonald (2020, National Institute on Ageing, Get the Most from the Canada & Quebec Pension Plans by Delaying Benefits)",
    showWhen: showRetirementQs,
  },
  {
    id: "q47",
    code: "Q47",
    section: 6,
    title: "Retirement Drawdown & Tax Order",
    prompt: "How do you plan to draw money from your investments once you step back from work?",
    kind: "single",
    options: [
      "Fixed inflation-adjusted rule (e.g., 4% rule)",
      "Flexible / variable spending (adjust modestly in bad or great market years)",
      "Live strictly off dividends and interest — never touch principal",
      "Conservative low withdrawal rate (~2%–3%) with lots of cushion",
      "Haven't mapped out a drawdown or account-withdrawal order yet",
    ],
    dataNote: "Broader global research across 38 developed countries puts a rigid, constant-spending safe rate closer to ~2.3%–2.7% over 30+ years. Flexible spending, RRSP meltdowns in low-bracket years, and delaying CPP/OAS safely support higher lifetime spending.",
    source: "Anarkulova, Cederburg & O'Doherty (2023) · Guyton & Klinger (2006)",
    chart: "swr",
    showWhen: showRetirementQs,
  },
  {
    id: "q48",
    code: "Q48",
    section: 6,
    title: "Guaranteed Lifetime Income & Annuities",
    prompt: "How interested are you in using a plain life annuity for guaranteed lifetime income—and roughly what share of your portfolio feels right to you?",
    kind: "single",
    options: [
      "0% — no interest (prefer full control / DB pension / very low drawdown rate)",
      "A modest slice (~10%–25%) later in retirement (age 70–85) to cover core expenses",
      "A larger slice (~30%–50%+) so most baseline spending is guaranteed for life",
      "I already own an annuity (plain life annuity, or variable / segregated-fund annuity)",
      "Not sure — don't know enough about annuities or how they compare to delaying CPP/OAS",
    ],
    dataNote: "Guaranteed lifetime income acts like 'zinc' — enough to cover your core floor, not zero and not 90% — and gives retirees a psychological 'license to spend.' Delay CPP to 70 first; watch the two-way advisor conflict (commission reps push high-fee variable/seg-fund annuities; AUM advisors often under-recommend plain life annuities).",
    source: "Yaari (1965) · Blanchett & Finke (2024, Retirement Income Institute) · Milevsky & Macqueen",
    showWhen: showRetirementQs,
  },
  {
    id: "q49",
    code: "Q49",
    section: 6,
    title: "Core Protection & Insurance",
    prompt: "Which of these insurance protections do you currently have in place?",
    kind: "multi",
    options: [
      "Term life insurance (covering income or debts while people depend on you)",
      "Disability insurance (workplace LTD or private own-occupation policy)",
      "Umbrella / excess personal liability coverage (above standard home & auto)",
      "Critical illness or long-term care insurance",
      "None — I'm self-insured (enough assets that my household would be fine without my income)",
      "None / not sure what I'm covered for",
    ],
    dataNote: "Good insurance covers low-probability, catastrophic risks you can't self-insure. For working Canadians (especially business owners), disability is statistically far more likely than early death. Crucial Canadian tax rule: personally paid disability premiums yield TAX-FREE payouts; corporate/employer-paid premiums yield taxable payouts.",
    source: "CLHIA · Income Tax Act (Canada) s. 6(1)(f)",
  },
  {
    id: "q50",
    code: "Q50",
    section: 6,
    title: "Permanent, Whole & Corporate Life Insurance",
    prompt: "Do you currently own—or are you considering or evaluating—permanent life insurance (whole life, universal life, or a corporate-owned policy)?",
    kind: "single",
    options: [
      "No — I only use term life (or self-insure)",
      "I'm currently considering or evaluating one (personally or inside my corporation)",
      "Yes — I already own a personal permanent / whole / universal life policy",
      "Yes — I already own a corporate-owned permanent life policy",
      "Not sure what type of life insurance I have",
    ],
    dataNote: "Compared to term life + low-cost investing, internal fees (~2%+ in UL), embedded taxes, and opaque dividend scales often erode the tax edge — and living longer lowers the return (in PWL Capital's model for a 40-yr-old male, after-tax death-benefit return drops from ~4.2% at age 80 to ~1.7% at age 100). Lapse studies show only ~31% of $500k+ whole-life policies remain in force at 30 years, and Ontario's FSRAO audit of 130 agents cited half for disclosure/misrepresentation issues. Fits a narrow niche: maxed registered accounts, permanent surplus, and a specific estate-liquidity need.",
    source: "PWL Capital Permanent Life Insurance Analysis · SOA/LIMRA Lapse Studies · FSRAO Compliance Review",
  },
  {
    id: "q51",
    code: "Q51",
    section: 6,
    title: "Wills, Powers of Attorney & Estate Basics",
    prompt: "Which of these estate and continuity pieces are currently up to date?",
    kind: "multi",
    options: [
      "Current will(s) reflecting our family, assets, and guardianship wishes",
      "Secondary (corporate) will for private company shares",
      "Powers of Attorney for both property/finances AND personal care/healthcare",
      "Named beneficiaries & successor holders checked on TFSA, RRSP/RRIF, and pensions",
      "Written 'in case of emergency' guide (accounts, passwords, advisors, key contacts)",
      "Executor & Power of Attorney named, informed, and willing",
      "None of these are done or up to date",
    ],
    dataNote: "Roughly half of Canadian adults lack an up-to-date will. Naming a spouse as TFSA 'successor holder' (not just beneficiary) preserves the tax-free wrapper; for corporate owners, a secondary will can legally bypass probate (~1.5% in Ontario), and post-mortem pipeline/s. 164(6) planning prevents corporate double taxation.",
    source: "Angus Reid Canadian Wills Survey · ITA s. 146.2 & s. 164(6) · Granovsky Dual-Will Precedent",
  },
  {
    id: "q52",
    code: "Q52",
    section: 6,
    title: "Anything Else? (Optional)",
    prompt: "Is there a specific question, worry, or unique piece of your situation you'd want factored in if you reach out?",
    kind: "text",
    placeholder: "e.g., Thinking about selling our business in 2 years, wondering if our advisor's fees are fair, or how to sequence RRSP vs. HoldCo withdrawals...",
    dataNote: "Completely optional — skip straight to your personalized 0–100 score, after-tax targets, lifetime cost math, and 4 printable professional question sheets.",
    source: "Lifetime Purpose · lifetimepurpose.ca",
  },
];

export interface SampleProfile {
  id: string;
  label: string;
  subtitle: string;
  answers: Answers;
}

// Q41 conditional check (shown to corporate owners): franchise / franchisor or major-vendor balances
export const FRANCHISE_OPTIONS: string[] = [
  "Yes — I own or operate a franchise",
  "Yes — my business holds balances or accounts with a franchisor or major vendor",
  "No",
  "Not sure",
];

export function hasFranchisorAccounts(a: Answers): boolean {
  return hasCorp(a) && getStr(a, "q41_franchise").startsWith("Yes");
}

export const SAMPLE_PROFILES: SampleProfile[] = [
  {
    id: "corp_owner",
    label: "Incorporated Business Owner (52, HoldCo + OpCo)",
    subtitle: "Franchise owner, OpCo + HoldCo, bank mutual funds, LCGE unpurified, evaluating corporate whole life",
    answers: {
      q1: "A major transition (exit, retirement, scaling back)",
      q2: "Cut back hours or delegate the parts I dislike",
      q3: "Fine on paper, but stretched or coasting",
      q4: "Consistently time-poor",
      q5: "Partnered or married with kids",
      q6: "Mostly aligned, with a few friction points",
      q7: "Probably not — most of it lives in my head",
      q8: "Open about principles (saving, compounding, trade-offs) without sharing exact dollar figures",
      q9: "Rough ballpark (within ~25%)",
      q10: 120000,
      q11: ["Experiences & travel with people I love", "Buying back time (outsourcing chores, convenience)"],
      q12: "Modestly (could trim ~10%–15%)",
      q13: "Natural saver — sometimes hard to give myself permission to spend",
      q14: "Barely different",
      q15: ["Selling a business or stepping back from work", "Estate, wills, or tax-structure cleanup", "Switching advisors or simplifying accounts"],
      q16_age: 52,
      q16_partner_age: 50,
      q17: "4–10 years away",
      q18: 180000,
      q19: "Half of years or less (early retirement, career breaks, or dividend-only corp pay)",
      q20: "Stepping down / winding down",
      q21: 90000,
      q22: "Comfortably (cash buffer, low fixed costs, or multiple income streams)",
      q23: "Own home — mortgage-free",
      q24: ["None"],
      q25: "Big Five bank advisor or branch mutual funds",
      q26: "Not sure — assume typical (~1% advisor fee, or ~2% all-in at a bank)",
      q26b: "Portfolio management only — I hear from them once or twice a year.",
      q27: "Bank mutual funds or actively managed funds (~1.0%–2.3% MER)",
      q27b: "Not sure",
      q28: "Considering or evaluating them",
      q28b: "Not really — mostly saw historical return charts",
      q29: "25%–75%",
      q30: "A few times a year",
      q31: "Heavy Canada home bias (50%+ Canadian stocks)",
      q32a: "70%–85% stocks (e.g., VGRO/XGRO)",
      q32b: "Feel nervous, check less often, and hold",
      q32c: ["3–6+ months of emergency cash buffer", "Low or flexible spending / withdrawal rate"],
      q33: "I prefer dividends for income, though I know share price adjusts",
      q34: "TFSA is maxed, RRSP has room",
      q35a_tfsa: 135000,
      q35a_rrsp: 220000,
      q35a_nonreg: 120000,
      q35a_nonreg_acb: 85000,
      q35b_tfsa: 135000,
      q35b_rrsp: 180000,
      q35b_nonreg: 50000,
      q35b_nonreg_acb: 40000,
      q36: "Not sure",
      q37: "Using and capturing full grants/room",
      q38: "No workplace pension",
      q39: "Yes — OpCo + Holding Company (HoldCo)",
      q40_surplus: 110000,
      q40_div_you: 90000,
      q40_div_spouse: 60000,
      q40_sal_you: 30000,
      q40_sal_spouse: 0,
      q41_opco_val: 350000,
      q41_opco_acb: 280000,
      q41_holdco_val: 950000,
      q41_holdco_acb: 650000,
      q41_franchise: "Yes — I own or operate a franchise",
      q42: "Heard of them, rely on my accountant",
      q43: "Dividends only",
      q44: ["Me personally", "My spouse", "A holding company (HoldCo)"],
      q45: "Haven't mapped out an exit or purification plan yet",
      q46: "Start around age 65",
      q47: "Haven't mapped out a drawdown or account-withdrawal order yet",
      q48: "Not sure — don't know enough about annuities or how they compare to delaying CPP/OAS",
      q49: ["Term life insurance (covering income or debts while people depend on you)"],
      q50: "I'm currently considering or evaluating one (personally or inside my corporation)",
      q51: ["Current will(s) reflecting our family, assets, and guardianship wishes"],
      q52: "Thinking about selling our operating company in 3–4 years and want to know how to clean up fees, OpCo cash, and corporate taxes.",
    },
  },
  {
    id: "salaried_family",
    label: "Salaried Family (41, Bank Advisor)",
    subtitle: "Two kids, mortgage, bank mutual funds, unused RRSP/TFSA room, missing wills & disability",
    answers: {
      q1: "Peace of mind & simplicity",
      q2: "Cut back hours or delegate the parts I dislike",
      q3: "Pretty good, with a few stress pockets",
      q4: "Busy, mostly manageable",
      q5: "Partnered or married with kids",
      q6: "Very aligned — we talk openly and want similar things",
      q7: "Mostly — they'd figure it out with some digging",
      q8: "Occasional conversations when it comes up",
      q9: "Yes — within ~10%",
      q10: 95000,
      q11: ["Experiences & travel with people I love", "Health, fitness & learning"],
      q12: "Modestly (could trim ~10%–15%)",
      q13: "Balanced — save steadily and enjoy spending",
      q14: "Slightly happier",
      q15: ["Paying down debt vs. investing", "Helping kids (school, home, gifting)", "Switching advisors or simplifying accounts"],
      q16_age: 41,
      q16_partner_age: 39,
      q17: "10+ years away",
      q18: 195000,
      q19: "Almost every year (near maximum CPP)",
      q20: "Roughly steady with inflation",
      q21: 28000,
      q22: "Manageable with temporary cuts",
      q23: "Own home — with a mortgage",
      q23b: "Debating paying it off faster vs. investing",
      q24: ["Vehicle or equipment loans"],
      q24b_amt: 22000,
      q24b_rate: "Moderate (5%–8%)",
      q25: "Big Five bank advisor or branch mutual funds",
      q26: "0% / nothing (they don't charge me a fee)",
      q26b: "Portfolio management only — I hear from them once or twice a year.",
      q27: "Bank mutual funds or actively managed funds (~1.0%–2.3% MER)",
      q27b: "No",
      q28: "No — sticking to public markets",
      q29: "25%–75%",
      q30: "Almost never — automated contributions & rare rebalancing",
      q31: "Heavy Canada home bias (50%+ Canadian stocks)",
      q32a: "70%–85% stocks (e.g., VGRO/XGRO)",
      q32b: "Stay the course (or buy more)",
      q32c: ["Adequate life and disability insurance coverage"],
      q33: "Not sure",
      q34: "Neither is maxed yet",
      q35a_tfsa: 55000,
      q35a_rrsp: 145000,
      q35a_nonreg: 35000,
      q35a_nonreg_acb: 28000,
      q35b_tfsa: 48000,
      q35b_rrsp: 110000,
      q35b_nonreg: 0,
      q35b_nonreg_acb: 0,
      q36: "Invest in non-registered even with unused TFSA/RRSP room",
      q37: "Eligible but haven't maximized yet",
      q38: "Defined Contribution (DC) pension or group RRSP with employer match",
      q39: "No — skip Section 5",
      q49: ["Term life insurance (covering income or debts while people depend on you)"],
      q50: "No — I only use term life (or self-insure)",
      q51: ["None of these are done or up to date"],
      q52: "We keep hearing our bank funds are 'no fee' but aren't sure what we're actually paying.",
    },
  },
  {
    id: "vgro_retiree",
    label: "Simple VGRO Early Retiree (55)",
    subtitle: "Low-cost DIY ETFs, ~2.2% flexible drawdown, RRSP meltdown & CPP-at-70 plan — Green benchmark",
    answers: {
      q1: "Freedom & time",
      q2: "Keep doing roughly what I do",
      q3: "Genuinely great — energized and content",
      q4: "Plenty of breathing room",
      q5: "Partnered or married with kids",
      q6: "Very aligned — we talk openly and want similar things",
      q7: "Yes — everything is documented and shared",
      q8: "Open about principles (saving, compounding, trade-offs) without sharing exact dollar figures",
      q9: "Yes — within ~10%",
      q10: 85000,
      q11: ["Experiences & travel with people I love", "Buying back time (outsourcing chores, convenience)", "Helping family or giving to causes"],
      q12: "Easily (could trim 20%+ without hurting quality of life)",
      q13: "Balanced — save steadily and enjoy spending",
      q14: "Barely different",
      q15: ["None — mostly steady state"],
      q16_age: 55,
      q16_partner_age: 53,
      q17: "Already retired / financially independent",
      q18: 90000,
      q19: "About two-thirds to three-quarters of years",
      q20: "Roughly steady with inflation",
      q21: 0,
      q22: "Comfortably (cash buffer, low fixed costs, or multiple income streams)",
      q23: "Own home — mortgage-free",
      q24: ["None"],
      q25: "Self-directed online brokerage (DIY ETFs/stocks)",
      q27: "All-in-one / broad index ETFs (~0.05%–0.25% MER)",
      q28: "No — sticking to public markets",
      q29: "0%–5% (virtually all broad index funds)",
      q30: "Almost never — automated contributions & rare rebalancing",
      q31: "Globally diversified (~20%–35% Canada, rest US + International)",
      q32a: "70%–85% stocks (e.g., VGRO/XGRO)",
      q32b: "Stay the course (or buy more)",
      q32c: ["3–6+ months of emergency cash buffer", "No withdrawal of more than 10% of the portfolio planned in the next 5 years", "Low or flexible spending / withdrawal rate"],
      q33: "Dividends are just one piece of total return (dividends + capital growth)",
      q34: "Yes — both TFSA and RRSP are maxed",
      q35a_tfsa: 185000,
      q35a_rrsp: 620000,
      q35a_nonreg: 1100000,
      q35a_nonreg_acb: 680000,
      q35b_tfsa: 185000,
      q35b_rrsp: 540000,
      q35b_nonreg: 420000,
      q35b_nonreg_acb: 290000,
      q36: "Match to my marginal tax bracket now vs. expected bracket in retirement",
      q37: "Using and capturing full grants/room",
      q38: "No workplace pension",
      q39: "No — skip Section 5",
      q46: "Delay both to age 70 (for +42% CPP and +36% OAS inflation-indexed income)",
      q47: "Conservative low withdrawal rate (~2%–3%) with lots of cushion",
      q48: "0% — no interest (prefer full control / DB pension / very low drawdown rate)",
      q49: ["None — I'm self-insured (enough assets that my household would be fine without my income)", "Umbrella / excess personal liability coverage (above standard home & auto)"],
      q50: "No — I only use term life (or self-insure)",
      q51: [
        "Current will(s) reflecting our family, assets, and guardianship wishes",
        "Powers of Attorney for both property/finances AND personal care/healthcare",
        "Named beneficiaries & successor holders checked on TFSA, RRSP/RRIF, and pensions",
        "Written 'in case of emergency' guide (accounts, passwords, advisors, key contacts)",
        "Executor & Power of Attorney named, informed, and willing",
      ],
      q52: "Mostly checking if there's any blind spot we missed in our RRSP meltdown plan.",
    },
  },
];

export const ADVICE_ONLY_PLANNERS = [
  { title: "Advice-Only Planners (Canada Directory)", site: "adviceonlyplanners.ca", href: "https://www.adviceonlyplanners.ca/", mark: "Fee-for-Service Directory" },
  { title: "Objective Financial Partners", site: "objectivefinancialpartners.com", href: "https://objectivefinancialpartners.com/", mark: "Advice-Only CFP" },
  { title: "Planeasy", site: "planeasy.ca", href: "https://www.planeasy.ca/", mark: "Advice-Only CFP" },
  { title: "Parallel Wealth", site: "parallelwealth.com", href: "https://www.parallelwealth.com/", mark: "Retirement & Tax Planning" },
  { title: "Boomer & Echo (Robb Engen)", site: "boomerandecho.com", href: "https://boomerandecho.com/", mark: "Advice-Only Planning" },
  { title: "FP Canada — Find a Planner Directory", site: "fpcanada.ca", href: "https://www.fpcanada.ca/findaplanner", mark: "Official CFP Directory" },
];

export const AUM_PROVIDERS = [
  { title: "PWL Capital (Featured — Evidence-Based Wealth & Tax Planning)", site: "pwlcapital.com", href: "https://pwlcapital.com/", mark: "Featured · Fiduciary AUM" },
  { title: "Steadyhand Investment Funds", site: "steadyhand.com", href: "https://www.steadyhand.com/", mark: "Transparent Low-Fee AUM" },
  { title: "Wealthsimple", site: "wealthsimple.com/en-ca", href: "https://www.wealthsimple.com/en-ca", mark: "Low-Cost Managed & DIY" },
  { title: "ModernAdvisor", site: "modernadvisor.ca", href: "https://www.modernadvisor.ca/", mark: "Canadian Robo-Advisor" },
];

export interface ResourceItem {
  tag: string;
  kind: "Research Paper" | "Canadian Guideline" | "Official Government Source" | "Canadian Guide";
  title: string;
  why: string;
  href: string;
}

// Primary research, official Canadian sources, and (only where needed) a specific Canadian guide.
// No podcast-network branding: link straight to the underlying paper, guideline, or source.
export const RESOURCE_CATALOG: ResourceItem[] = [
  { tag: "fees", kind: "Canadian Guide", title: "The Loonie Doctor — Investment Management Fees: The Potential Cost of Complacency", why: "Shows in dollars how a 1–2% yearly fee quietly compounds into a large share of your lifetime wealth.", href: "https://www.looniedoctor.ca/2024/10/25/investment-management-fees/" },
  { tag: "investing", kind: "Research Paper", title: "Bessembinder (2018) — Do Stocks Outperform Treasury Bills? (Journal of Financial Economics)", why: "Most individual stocks lag T-bills over their lifetimes; the market's gains come from a small minority of stocks — the core case for owning the whole market through broad index funds.", href: "https://wpcarey.asu.edu/department-finance/faculty-research/do-stocks-outperform-treasury-bills" },
  { tag: "happiness", kind: "Research Paper", title: "Killingsworth, Kahneman & Mellers (2023) — Income and Emotional Well-Being: A Conflict Resolved (PNAS)", why: "Well-being keeps rising with income for most people but flattens for the least happy — a useful lens on whether more money, or more time and less stress, is what would help you most.", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10013834/" },
  { tag: "corp", kind: "Canadian Guide", title: "The Loonie Doctor — How to Pay Salary vs. Dividends From Your Corporation", why: "Walks through how salary builds RRSP and CPP room while dividends interact with RDTOH and passive-income rules inside a Canadian corporation.", href: "https://www.looniedoctor.ca/2023/06/02/corporation-pay-self/" },
  { tag: "cpp", kind: "Research Paper", title: "Bonnie-Jeanne MacDonald / National Institute on Ageing — Get the Most from the Canada & Quebec Pension Plans by Delaying Benefits", why: "The Canadian research behind delaying CPP: the inflation-protected, longevity-insured income you gain by waiting, and why breakeven thinking misleads.", href: "https://niageing.ca/reports/get-the-most-from-the-canada-quebec-pension-plans-by-delaying-benefits/" },
  { tag: "drawdown", kind: "Research Paper", title: "Anarkulova, Cederburg, O'Doherty & Sias — The Safe Withdrawal Rate: Evidence from a Broad Sample of Developed Markets", why: "Across 38 developed markets, a rigid inflation-adjusted withdrawal rate that survives 30+ years is far below the classic 4% — the case for flexible spending and a tax-smart withdrawal order.", href: "https://www.cambridge.org/core/journals/journal-of-pension-economics-and-finance/article/abs/safe-withdrawal-rate-evidence-from-a-broad-sample-of-developed-markets/5D6C1EBBAFE135FC27D236C9F46E677F" },
  { tag: "annuities", kind: "Canadian Guide", title: "The Loonie Doctor — Should I Consider Buying Into a Group Pension?", why: "Lays out the core questions for turning savings into guaranteed lifetime income, including how it compares with delaying CPP.", href: "https://www.looniedoctor.ca/2025/04/25/core-questions-when-considering-buying-a-pension/" },
  { tag: "perm_ins", kind: "Canadian Guide", title: "The Loonie Doctor — Sales Pitches: The Legend of Permanent Life & Pandora's Private Equity Box", why: "A plain-English Canadian look at how permanent life insurance is sold, what it really costs, and the questions to ask before committing.", href: "https://www.looniedoctor.ca/2024/03/22/private-equity-whole-life-insurance/" },
  { tag: "private", kind: "Canadian Guide", title: "The Loonie Doctor — Sales Pitches: The Legend of Permanent Life & Pandora's Private Equity Box", why: "Explains the fees, liquidity limits, and smoothed-looking returns behind private equity offers, and what to check before allocating.", href: "https://www.looniedoctor.ca/2024/03/22/private-equity-whole-life-insurance/" },
  { tag: "estate", kind: "Official Government Source", title: "Ontario.ca — Administering Estates", why: "What happens to an estate with and without a will, and why up-to-date wills, powers of attorney, and beneficiary designations spare your family delay and cost.", href: "https://www.ontario.ca/page/administering-estates" },
];

// Each Top 3 action -> its one best link, and -> the reading topic that best matches it.
export interface ActionLink {
  linkLabel: string;
  linkUrl?: string;
  sheet?: "spouse" | "cpa" | "planner" | "lawyer";
}

export const ACTION_LINKS: Record<string, ActionLink> = {
  fee_drag: { linkLabel: "Read: The cost of investment fees (The Loonie Doctor) →", linkUrl: "https://www.looniedoctor.ca/2024/10/25/investment-management-fees/" },
  advisor_value: { linkLabel: "Find a CFP®: FP Canada Planner Directory →", linkUrl: "https://www.fpcanada.ca/planner-directory" },
  simplify_index: { linkLabel: "Read: Bessembinder (2018), Do Stocks Outperform Treasury Bills? →", linkUrl: "https://wpcarey.asu.edu/department-finance/faculty-research/do-stocks-outperform-treasury-bills" },
  stop_tinkering: { linkLabel: "Read: Bessembinder (2018), Do Stocks Outperform Treasury Bills? →", linkUrl: "https://wpcarey.asu.edu/department-finance/faculty-research/do-stocks-outperform-treasury-bills" },
  risk_mismatch: { linkLabel: "See: Canadian Portfolio Manager model ETF portfolios →", linkUrl: "https://canadianportfoliomanagerblog.com/model-etf-portfolios/" },
  private_eval: { linkLabel: "Read: Sales pitches & private equity (The Loonie Doctor) →", linkUrl: "https://www.looniedoctor.ca/2024/03/22/private-equity-whole-life-insurance/" },
  shelter_room: { linkLabel: "Check: CRA Tax-Free Savings Account rules & room →", linkUrl: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/tax-free-savings-account.html" },
  resp_fhsa: { linkLabel: "Read: CRA Registered Education Savings Plans (RESP) →", linkUrl: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/registered-education-savings-plans-resps.html" },
  lcge_purify: { linkLabel: "Read: CRA Capital Gains Deduction (LCGE) rules →", linkUrl: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/line-25400-capital-gains-deduction.html" },
  corp_comp: { linkLabel: "Open your Accountant (CPA) Question Sheet →", sheet: "cpa" },
  cpp_delay: { linkLabel: "Read: NIA — Get the Most from CPP/QPP by Delaying Benefits →", linkUrl: "https://niageing.ca/reports/get-the-most-from-the-canada-quebec-pension-plans-by-delaying-benefits/" },
  drawdown_order: { linkLabel: "Open your CFP® Question Sheet →", sheet: "planner" },
  core_insurance: { linkLabel: "Read: Insurance — playing the game like a professional (The Loonie Doctor) →", linkUrl: "https://www.looniedoctor.ca/2023/03/10/insurance-needs/" },
  perm_life_eval: { linkLabel: "Read: The legend of permanent life (The Loonie Doctor) →", linkUrl: "https://www.looniedoctor.ca/2024/03/22/private-equity-whole-life-insurance/" },
  perm_life_review: { linkLabel: "Read: The legend of permanent life (The Loonie Doctor) →", linkUrl: "https://www.looniedoctor.ca/2024/03/22/private-equity-whole-life-insurance/" },
  wills_poa: { linkLabel: "Open your Estate Lawyer Question Sheet →", sheet: "lawyer" },
  dual_will: { linkLabel: "Open your Estate / Corporate Lawyer Question Sheet →", sheet: "lawyer" },
  cc_debt: { linkLabel: "Read: FCAC — Paying back your debt →", linkUrl: "https://www.canada.ca/en/financial-consumer-agency/services/debt/paying-debt.html" },
  buy_time: { linkLabel: "Read: Killingsworth, Kahneman & Mellers (2023, PNAS) →", linkUrl: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10013834/" },
  continuity_doc: { linkLabel: "Open your Spouse / Partner Question Sheet →", sheet: "spouse" },
};

export const ACTION_RESOURCE_TAG: Record<string, string> = {
  fee_drag: "fees",
  advisor_value: "fees",
  simplify_index: "investing",
  stop_tinkering: "investing",
  risk_mismatch: "investing",
  private_eval: "private",
  shelter_room: "investing",
  resp_fhsa: "estate",
  lcge_purify: "corp",
  corp_comp: "corp",
  cpp_delay: "cpp",
  drawdown_order: "drawdown",
  core_insurance: "estate",
  perm_life_eval: "perm_ins",
  perm_life_review: "perm_ins",
  wills_poa: "estate",
  dual_will: "estate",
  cc_debt: "happiness",
  buy_time: "happiness",
  continuity_doc: "estate",
};

export interface CalculatorItem {
  id: string;
  title: string;
  site: string;
  href: string;
  why: string;
}

export const CALC_FICALC: CalculatorItem = {
  id: "ficalc",
  title: "FICalc — Retirement Withdrawal Strategy Simulator",
  site: "ficalc.app",
  href: "https://ficalc.app/",
  why: "Replays your retirement withdrawals against real historical market sequences, including variable and flexible withdrawal strategies — a quick stress test of whether your drawdown plan survives bad decades.",
};
export const CALC_LD_CORP: CalculatorItem = {
  id: "ld_corp",
  title: "The Loonie Doctor — Corp vs RRSP vs TFSA Retirement Planning Simulator",
  site: "looniedoctor.ca",
  href: "https://www.looniedoctor.ca/corporation-vs-rrsp-vs-tfsa-calculator/",
  why: "Models how saving and investing inside your corporation compares with RRSP and TFSA over time, after Canadian corporate and personal tax.",
};
export const CALC_LD_FEE: CalculatorItem = {
  id: "ld_fee",
  title: "The Loonie Doctor — Effect of Fees on Long-Term Portfolio Growth",
  site: "looniedoctor.ca",
  href: "https://www.looniedoctor.ca/advisor-fee-vs-diy-compound-growth/",
  why: "Shows in dollars how a yearly fee gap compounds over decades, so you can see what your all-in cost is really worth.",
};
export const CALC_LD_DRAWDOWN: CalculatorItem = {
  id: "ld_drawdown",
  title: "The Loonie Doctor — The Decumulator: Retirement Portfolio Drawdown",
  site: "looniedoctor.ca",
  href: "https://www.looniedoctor.ca/retirement-portfolio-drawdown-calculator/",
  why: "A Canadian drawdown calculator for testing how long a portfolio lasts under different spending, return, and tax assumptions.",
};
