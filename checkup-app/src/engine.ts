import {
  ACTION_LINKS,
  ACTION_RESOURCE_TAG,
  CALC_FICALC,
  CALC_LD_CORP,
  CALC_LD_DRAWDOWN,
  CALC_LD_FEE,
  RESOURCE_CATALOG,
  getArr,
  getNum,
  getStr,
  hasCorp,
  hasDBPension,
  hasFranchisorAccounts,
  hasKids,
  hasOrConsideringPE,
  isPartnered,
  showRetirementQs,
  usesHumanAdvisor,
  type Answers,
  type CalculatorItem,
  type ResourceItem,
} from "./data";

export interface ActionItem {
  id: string;
  priority: number;
  title: string;
  why: string;
  nextStep: string;
  tag: string;
  linkLabel?: string;
  linkUrl?: string;
  sheet?: "spouse" | "cpa" | "planner" | "lawyer";
}

export interface CostEstimate {
  title: string;
  lifetimeCost: number;
  summary: string;
  formula: string;
}

export interface AfterTaxBreakdown {
  tfsaGross: number;
  rrspGross: number;
  nonRegGross: number;
  nonRegAcb: number;
  corpGross: number;
  corpAcb: number;
  totalGross: number;
  tfsaAfterTax: number;
  rrspAfterTax: number;
  nonRegAfterTax: number;
  corpAfterTax: number;
  totalAfterTax: number;
  annualSpendingTarget: number;
  estCppOasAnnual: number;
  dbPensionAnnual: number;
  netGapFromPortfolio: number;
  targetAfterTaxLow: number;
  targetAfterTaxHigh: number;
  yearsToExit: number;
  projectedAfterTaxAtExit: number;
  legacyLowAge90: number;
  legacyHighAge90: number;
  impliedSavingsRatePct: number;
}

export interface MeetingSheet {
  id: "spouse" | "cpa" | "planner" | "lawyer";
  title: string;
  roleNote: string;
  goalSummary: string;
  tailored: string[];
  standard: string[];
  extraHeading?: string;
  extra?: string[];
  footerTip?: string;
  footerTipUrl?: string;
  footerTipLinkLabel?: string;
}

export interface AiPrompt {
  id: string;
  title: string;
  why: string;
  prompt: string;
}

export interface CheckupReport {
  score: number;
  band: "green" | "yellow" | "red";
  bandHeadline: string;
  bandDetail: string;
  estAllInFeePct: number;
  afterTax: AfterTaxBreakdown;
  top3: ActionItem[];
  allActions: ActionItem[];
  costEstimates: CostEstimate[];
  sheets: MeetingSheet[];
  resources: ResourceItem[];
  aiPrompts: AiPrompt[];
  showLongevityNote: boolean;
  franchiseCheck: boolean;
  summaryText: string;
  calculators: CalculatorItem[];
  riskCapacity: { answered: boolean; pillars: number; low: boolean; aggressive: boolean; mismatch: boolean };
}

export function fmtMoney(n: number): string {
  const abs = Math.abs(Math.round(n));
  const s = "$" + abs.toLocaleString("en-CA");
  return n < 0 ? "-" + s : s;
}

export function estimateAllInFeePct(a: Answers): number {
  const where = getStr(a, "q25");
  const adv = getStr(a, "q26");
  const hold = getStr(a, "q27");

  let advFee = 0;
  if (where === "Self-directed online brokerage (DIY ETFs/stocks)" || where === "Mostly cash / GICs / savings accounts") {
    advFee = 0;
  } else if (where === "Robo-advisor (e.g., Wealthsimple, ModernAdvisor)") {
    advFee = adv === "Under 0.50%" ? 0.4 : adv === "0.50% – 1.00%" ? 0.65 : 0.5;
  } else if (adv === "0% / nothing (they don't charge me a fee)") {
    advFee = 0; // trailing commission is typically embedded in MER
  } else if (adv === "Under 0.50%") {
    advFee = 0.4;
  } else if (adv === "0.50% – 1.00%") {
    advFee = 0.8;
  } else if (adv === "1.00% – 1.50%") {
    advFee = 1.25;
  } else if (adv === "Over 1.50%") {
    advFee = 1.75;
  } else if (usesHumanAdvisor(a)) {
    advFee = 1.0;
  }

  let mer = 0.22;
  if (hold === "All-in-one / broad index ETFs (~0.05%–0.25% MER)") mer = 0.22;
  else if (hold === "Mix of index ETFs and individual stocks") mer = 0.18;
  else if (hold === "Bank mutual funds or actively managed funds (~1.0%–2.3% MER)") mer = 1.95;
  else if (hold === "Segregated funds or structured notes (~2.0%–3.0%+ MER)") mer = 2.6;
  else if (hold === "Mostly GICs, HISAs, or cash") mer = 0.05;
  else if (hold === "Not sure what my underlying fund MER is") mer = usesHumanAdvisor(a) ? 1.85 : 0.5;

  // Avoid double-counting if bank mutual fund MER already embeds ~1% trailing commission
  if (
    (where === "Big Five bank advisor or branch mutual funds" || where === "Insurance company or commission-based advisor") &&
    mer >= 1.8 &&
    advFee >= 0.8
  ) {
    return Math.min(2.8, Math.max(mer, advFee + 0.5));
  }
  return Math.round((advFee + mer) * 100) / 100;
}

export function computeReport(a: Answers): CheckupReport {
  const partnered = isPartnered(a);
  const kids = hasKids(a);
  const corp = hasCorp(a);
  const franchise = hasFranchisorAccounts(a);
  const age = Math.max(20, getNum(a, "q16_age") || 45);
  const spending = getNum(a, "q10") || 95000;
  const income = getNum(a, "q18") || 140000;
  const annualSavings = getNum(a, "q21");
  const runway = getStr(a, "q17");
  const yearsToExit =
    runway === "Already retired / financially independent"
      ? 0
      : runway === "Within 1–3 years"
      ? 2
      : runway === "4–10 years away"
      ? 7
      : runway === "Don't plan to fully stop working"
      ? 10
      : Math.max(5, 62 - age);

  // Account balances
  const tfsaGross = getNum(a, "q35a_tfsa") + (partnered ? getNum(a, "q35b_tfsa") : 0);
  const rrspGross = getNum(a, "q35a_rrsp") + (partnered ? getNum(a, "q35b_rrsp") : 0);
  const nonRegGross = getNum(a, "q35a_nonreg") + (partnered ? getNum(a, "q35b_nonreg") : 0);
  const nonRegAcbRaw = getNum(a, "q35a_nonreg_acb") + (partnered ? getNum(a, "q35b_nonreg_acb") : 0);
  const nonRegAcb = nonRegAcbRaw > 0 ? Math.min(nonRegAcbRaw, nonRegGross) : nonRegGross * 0.7;

  const opcoVal = corp ? getNum(a, "q41_opco_val") : 0;
  const opcoAcb = corp ? getNum(a, "q41_opco_acb") : 0;
  const holdcoVal = corp ? getNum(a, "q41_holdco_val") : 0;
  const holdcoAcb = corp ? getNum(a, "q41_holdco_acb") : 0;
  const corpGross = opcoVal + holdcoVal;
  const corpAcbRaw = opcoAcb + holdcoAcb;
  const corpAcb = corpAcbRaw > 0 ? Math.min(corpAcbRaw, corpGross) : corpGross * 0.7;

  const totalGross = tfsaGross + rrspGross + nonRegGross + corpGross;

  // Transparent after-tax haircuts:
  // TFSA = 100% spendable
  // RRSP/RRIF = ~72% (assumes ~28% blended lifetime withdrawal tax)
  // Personal Non-Reg = Principal (ACB) tax-free + Capital gain taxed at ~25% effective (50% inclusion * ~50% top or ~22% blended -> use ~22% effective tax on gain)
  // Corp (OpCo/HoldCo) = ~65% net spendable after corporate capital gains/passive tax + personal non-eligible dividend integration (with partial CDA relief on gains)
  const tfsaAfterTax = tfsaGross;
  const rrspAfterTax = Math.round(rrspGross * 0.72);
  const nonRegGain = Math.max(0, nonRegGross - nonRegAcb);
  const nonRegAfterTax = Math.round(nonRegGross - nonRegGain * 0.22);
  const corpAfterTax = Math.round(corpGross * 0.65);
  const totalAfterTax = tfsaAfterTax + rrspAfterTax + nonRegAfterTax + corpAfterTax;

  // Estimate after-tax CPP + OAS per person (in today's dollars)
  const cppHist = getStr(a, "q19");
  const cppMult =
    cppHist === "Almost every year (near maximum CPP)"
      ? 0.92
      : cppHist === "About two-thirds to three-quarters of years"
      ? 0.7
      : cppHist === "Half of years or less (early retirement, career breaks, or dividend-only corp pay)"
      ? 0.45
      : 0.68;
  const cppChoice = getStr(a, "q46");
  const cppTimingFactor =
    cppChoice === "Delay both to age 70 (for +42% CPP and +36% OAS inflation-indexed income)"
      ? 1.38
      : cppChoice === "Take CPP early (age 60–64)"
      ? 0.76
      : 1.0;
  // Base age-65 max CPP ~$17,000 + OAS ~$8,800 per person, after ~15% blended retirement tax
  const perPersonGov = (17000 * cppMult + 8800) * cppTimingFactor * 0.85;
  const estCppOasAnnual = Math.round(perPersonGov * (partnered ? 1.85 : 1.0));
  const dbPensionAnnual = hasDBPension(a) ? Math.round(getNum(a, "q38b_amt") * 0.78) : 0;

  const netGapFromPortfolio = Math.max(0, spending - estCppOasAnnual - dbPensionAnnual);
  // Target after-tax portfolio at 3.5% (low end) to 3.0% (high cushion end)
  const targetAfterTaxLow = Math.round(netGapFromPortfolio / 0.035);
  const targetAfterTaxHigh = Math.round(netGapFromPortfolio / 0.03);

  const feePct = estimateAllInFeePct(a);
  const realNetReturn = Math.max(0.015, 0.042 - Math.max(0, feePct - 0.22) / 100);
  // Project current after-tax wealth + after-tax annual savings (~80% effective after-tax factor on new savings) to exit
  let proj = totalAfterTax;
  for (let y = 0; y < yearsToExit; y++) {
    proj = proj * (1 + realNetReturn) + annualSavings * 0.82;
  }
  const projectedAfterTaxAtExit = Math.round(proj);

  // Project Age-90 legacy range at 2.5% vs 4.5% real net return
  const exitAge = Math.min(85, age + yearsToExit);
  const retirementYears = Math.max(5, 90 - exitAge);
  const simLegacy = (rate: number): number => {
    let bal = projectedAfterTaxAtExit;
    for (let y = 0; y < retirementYears; y++) {
      const yrAge = exitAge + y;
      const gov = yrAge >= 65 ? estCppOasAnnual : 0;
      const db = yrAge >= (getNum(a, "q38b_age") || 65) ? dbPensionAnnual : 0;
      const draw = Math.max(0, spending - gov - db);
      bal = bal * (1 + rate) - draw;
      if (bal < 0) bal = 0;
    }
    return Math.round(bal);
  };
  const legacyLowAge90 = simLegacy(0.025);
  const legacyHighAge90 = simLegacy(0.045);
  const impliedSavingsRatePct = income > 0 ? Math.round((annualSavings / income) * 100) : 0;

  // SCORING (0-100) & ACTION ITEMS
  let score = 100;
  const actions: ActionItem[] = [];
  const tags = new Set<string>();

  // 1. Fees & Advisor Value (up to -22 pts)
  if (feePct >= 1.5) {
    score -= 18;
    tags.add("fees");
    actions.push({
      id: "fee_drag",
      priority: 98,
      title: "Audit & cut all-in investment fees (~" + feePct.toFixed(2) + "%/yr)",
      why:
        getStr(a, "q26") === "0% / nothing (they don't charge me a fee)"
          ? "Bank and commission funds rarely charge '$0' — trailing commissions (~1%) are embedded inside ~2% MERs, silently compounding against you."
          : "Paying ~" + feePct.toFixed(2) + "%/yr instead of ~0.22% for broad all-in-one ETFs (or a transparent fiduciary/advice-only setup) drags down your long-term net wealth dramatically.",
      nextStep: "Request your annual CRM2 Fee & Performance Report in dollars, then compare DIY/ETF (~0.22%) + advice-only planning or a transparent fiduciary firm like PWL Capital.",
      tag: "fees",
    });
  } else if (feePct >= 0.9 && getStr(a, "q26b") !== "We have a written financial plan and they check in proactively on life changes.") {
    score -= 9;
    tags.add("fees");
    actions.push({
      id: "advisor_value",
      priority: 82,
      title: "Confirm you are getting full lifetime tax & withdrawal planning for your ~" + feePct.toFixed(2) + "% fee",
      why: "Paying ~1%+/yr purely for fund selection or an annual check-in leaves the highest-value work (lifetime tax smoothing, RRSP/HoldCo sequencing, estate/trust coordination) on the table.",
      nextStep: "Bring the CFP® Question Sheet to your next review to test whether your fee includes real lifetime tax and drawdown modeling.",
      tag: "fees",
    });
  }

  // 2. Investing Discipline (active/home-bias/tinkering/behavioural mismatch/private equity)
  if (getStr(a, "q29") === "75%–100% (mostly individual stocks or active funds)" || getStr(a, "q29") === "25%–75%") {
    score -= getStr(a, "q29") === "75%–100% (mostly individual stocks or active funds)" ? 10 : 5;
    tags.add("investing");
    actions.push({
      id: "simplify_index",
      priority: 76,
      title: "Shift core equity holdings toward broad, globally diversified index ETFs",
      why: "SPIVA Canada shows ~90%+ of active equity funds lag their index over 10–15 years, and most individual stocks underperform T-bills over their lifetime.",
      nextStep: "Review capital gains tax impact (ACB) first, then gradually consolidate into a simple all-in-one ETF (e.g., VEQT/VGRO/VBAL) matching your real risk tolerance.",
      tag: "investing",
    });
  }
  if (getStr(a, "q31") === "Heavy Canada home bias (50%+ Canadian stocks)" || getStr(a, "q31") === "Almost all US stocks (S&P 500 / Nasdaq)") {
    score -= 4;
    tags.add("investing");
  }
  if (getStr(a, "q30") === "Monthly or whenever headlines look scary/exciting" || getStr(a, "q30") === "Frequently (weekly+)") {
    score -= 8;
    tags.add("investing");
    actions.push({
      id: "stop_tinkering",
      priority: 78,
      title: "Automate contributions and reduce market-news trading",
      why: "Barber & Odean (2000) found frequent retail traders underperform the market by ~6.5%/yr.",
      nextStep: "Write a 1-page Investment Policy Statement with fixed rebalancing bands so headlines never dictate trades.",
      tag: "investing",
    });
  }
  if (
    (getStr(a, "q32a") === "90%–100% stocks (e.g., VEQT/XEQT)" || getStr(a, "q32a") === "70%–85% stocks (e.g., VGRO/XGRO)") &&
    (getStr(a, "q32b") === "Probably move some to cash to stop the bleeding" || getStr(a, "q32b") === "Sell most of it until things feel safe")
  ) {
    score -= 10;
    tags.add("investing");
    actions.push({
      id: "risk_mismatch",
      priority: 90,
      title: "Align your stock/bond mix with your real 35%-drawdown comfort",
      why: "Holding 80%–100% stocks when a 35% drop would push you into cash risks locking in permanent losses at the worst moment.",
      nextStep: "Consider stepping down one notch in equity allocation (e.g., VGRO → VBAL) before the next bear market hits.",
      tag: "investing",
    });
  }
  // Risk capacity vs. risk tolerance (Q32c)
  const q32c = getArr(a, "q32c");
  const rcAnswered = q32c.length > 0;
  const rcPillars = q32c.filter((x: string) => !x.startsWith("None")).length;
  const rcLow = rcAnswered && rcPillars <= 1;
  const rcHighEquity = getStr(a, "q32a") === "90%–100% stocks (e.g., VEQT/XEQT)" || getStr(a, "q32a") === "70%–85% stocks (e.g., VGRO/XGRO)";
  const rcHighTolerance = getStr(a, "q32b") === "Stay the course (or buy more)";
  const rcMismatch = rcLow && (rcHighEquity || rcHighTolerance);
  if (rcMismatch) {
    score -= 6;
    tags.add("investing");
    actions.push({
      id: "risk_capacity",
      priority: 88,
      title: "Check your risk capacity, not just your risk tolerance (" + rcPillars + " of 5 capacity pillars in place)",
      why:
        "You " + (rcHighTolerance ? "said you'd stay the course through a 35% drop" : "hold a stock-heavy mix") +
        (rcHighEquity ? " and hold " + (getStr(a, "q32a").startsWith("90%") ? "90%–100%" : "70%–85%") + " in stocks" : "") +
        ", but only " + rcPillars + " of 5 financial capacity pillars " + (rcPillars === 1 ? "is" : "are") + " in place. Risk tolerance is what your nerves can handle; risk capacity is what your finances can absorb. High confidence with thin capacity (little cash buffer, no income floor, a large planned withdrawal, or missing insurance) can force a sale at the bottom even if you never panic.",
      nextStep: "Shore up capacity first (emergency cash, insurance, a plan for any large withdrawal in the next 5 years), then set your stock/bond mix by whichever is lower — capacity or tolerance. Ask a CFP® how they assess the two separately.",
      tag: "investing",
    });
  }

  if (hasOrConsideringPE(a) && getStr(a, "q28b") !== "Very familiar — I've stress-tested fees, liquidity, and leverage") {
    score -= 5;
    tags.add("private");
    actions.push({
      id: "private_eval",
      priority: 74,
      title: "Stress-test liquidity, redemption gates, and net-of-fee returns before committing to private markets",
      why: "Private funds can look smooth due to appraisal lag ('volatility laundering') and headline IRR can overstate true wealth creation.",
      nextStep: "Ask for time-weighted net returns, full layered fee schedules, lock-up/gating terms, and an independent second opinion.",
      tag: "private",
    });
  }

  // 3. Canadian Accounts & Tax
  const q34 = getStr(a, "q34");
  if (q34 === "Neither is maxed yet" || q34 === "TFSA is maxed, RRSP has room" || q34 === "RRSP is maxed, TFSA has room" || q34 === "Not sure") {
    if (nonRegGross > 10000 || getStr(a, "q36") === "Invest in non-registered even with unused TFSA/RRSP room") {
      score -= 8;
      actions.push({
        id: "shelter_room",
        priority: 87,
        title: "Move taxable non-registered dollars into unused TFSA & RRSP room",
        why: "Holding investments in a taxable account while TFSA/RRSP room sits open creates avoidable annual tax drag.",
        nextStep: "Check your CRA My Account for exact TFSA & RRSP limits and match contributions to your marginal tax bracket.",
        tag: "fees",
      });
    } else if (q34 === "Not sure") {
      score -= 4;
    }
  }
  if (getStr(a, "q37") === "Eligible but haven't maximized yet") {
    score -= 4;
    actions.push({
      id: "resp_fhsa",
      priority: 70,
      title: "Capture free RESP grants (20% CESG match) or FHSA tax-free room",
      why: "Leaving 20% guaranteed government matching grants or double-tax-advantaged FHSA room unused is hard to beat.",
      nextStep: "Set up an automatic monthly RESP ($208.33/mo per child for full $500/yr CESG) or FHSA transfer.",
      tag: "estate",
    });
  }

  // 4. Corporate & LCGE
  if (corp) {
    tags.add("corp");
    if (opcoVal > 50000 && getStr(a, "q45") === "Haven't mapped out an exit or purification plan yet") {
      score -= 10;
      actions.push({
        id: "lcge_purify",
        priority: 95,
        title: "Start OpCo purification planning for the $1.25M+ LCGE at least 24 months before exit",
        why: "Holding " + fmtMoney(opcoVal) + " of passive investments inside OpCo can disqualify your shares from the Lifetime Capital Gains Exemption (>90% active at sale, >50% over the prior 24 months).",
        nextStep: "Use the Accountant & Corporate Lawyer Question Sheets to map out purifying OpCo into HoldCo or paying down debt well ahead of any sale.",
        tag: "corp",
      });
    }
    if (getStr(a, "q43") === "Dividends only" || getStr(a, "q42") === "Never heard of them") {
      score -= 6;
      actions.push({
        id: "corp_comp",
        priority: 80,
        title: "Review corporate salary vs. dividends and notional accounts (RDTOH, CDA, GRIP)",
        why: "Dividend-only pay forfeits RRSP and CPP room while passive corporate investing triggers ~50%+ upfront tax and the $50k small-business deduction grind.",
        nextStep: "Ask your CPA for a current notional-account schedule (ERDTOH, NERDTOH, CDA, GRIP) and run a salary-vs-dividend comparison.",
        tag: "corp",
      });
    }
  }

  // 5. Retirement Drawdown, CPP/OAS, Annuities
  if (showRetirementQs(a)) {
    if (getStr(a, "q46") === "Take CPP early (age 60–64)" || getStr(a, "q46") === "Haven't decided yet" || getStr(a, "q46") === "Start around age 65") {
      score -= getStr(a, "q46") === "Take CPP early (age 60–64)" ? 8 : 4;
      tags.add("cpp");
      actions.push({
        id: "cpp_delay",
        priority: 84,
        title: "Model delaying CPP & OAS to age 70 (+42% CPP / +36% OAS inflation-indexed)",
        why: "Delaying CPP from 60 to 70 more than doubles guaranteed lifetime CPI-indexed income — and you cannot buy a private inflation-indexed life annuity in Canada. Don't judge it against life expectancy at birth (~82): once you have already reached 65, FP Canada's table gives a 65-year-old a 50% chance of reaching 89 (man) / 91 (woman) / 94 for at least one of a couple, and a 25% chance of reaching 94 / 96 / 98 — so a 'breakeven around 82' understates how long the bigger cheque is likely to keep paying.",
        nextStep: "Download your Service Canada Statement of Contributions and model bridging ages 60–70 with an RRSP meltdown.",
        tag: "cpp",
      });
    }
    if (getStr(a, "q47") === "Haven't mapped out a drawdown or account-withdrawal order yet" || getStr(a, "q47") === "Fixed inflation-adjusted rule (e.g., 4% rule)") {
      score -= 6;
      tags.add("drawdown");
      actions.push({
        id: "drawdown_order",
        priority: 83,
        title: "Build a tax-smart retirement drawdown & RRSP meltdown sequence",
        why: "Global research puts a rigid constant safe withdrawal rate near ~2.3%–2.7%, whereas flexible spending + low-bracket RRSP meltdowns before age 71 avoid OAS clawbacks and steep estate tax.",
        nextStep: "Use the CFP® Question Sheet to map out multi-decade RRSP / HoldCo / Non-Reg / TFSA withdrawal order.",
        tag: "drawdown",
      });
    }
    if (getStr(a, "q48").startsWith("I already own an annuity") || getStr(a, "q48").startsWith("Not sure")) {
      tags.add("annuities");
    }
  }

  // 6. Insurance, Permanent Life & Estate
  const q49 = getArr(a, "q49");
  const selfInsured = q49.some((x: string) => x.startsWith("None — I'm self-insured"));
  const hasDisability = q49.some((x: string) => x.startsWith("Disability"));
  const hasTerm = q49.some((x: string) => x.startsWith("Term life"));
  if (!selfInsured && runway !== "Already retired / financially independent" && (!hasDisability || (kids && !hasTerm))) {
    score -= 9;
    actions.push({
      id: "core_insurance",
      priority: 89,
      title: "Close core protection gaps (personally paid own-occupation disability & term life)",
      why: "Losing your earning power during working years is far more likely than early death — and paying disability premiums personally makes any payout 100% tax-free (ITA s. 6(1)(f)).",
      nextStep: "Compare independent own-occupation disability and simple level-term life quotes while healthy.",
      tag: "estate",
    });
  }

  const q50 = getStr(a, "q50");
  if (q50 === "I'm currently considering or evaluating one (personally or inside my corporation)") {
    score -= 6;
    tags.add("perm_ins");
    actions.push({
      id: "perm_life_eval",
      priority: 92,
      title: "Get an independent, non-commissioned second opinion before buying permanent life insurance",
      why: "Internal fees (~2%+ in UL), embedded taxes, and declining long-horizon returns (~4.2% at 80 → ~1.7% at 100 in PWL's model) mean term + low-cost ETFs usually beat permanent policies unless registered accounts are maxed and you have a specific estate-liquidity need.",
      nextStep: "Request stress-tested −1% and −2% dividend-scale illustrations and compare side-by-side against term life + ETFs with an advice-only planner.",
      tag: "perm_ins",
    });
  } else if (q50.startsWith("Yes — I already own")) {
    tags.add("perm_ins");
    actions.push({
      id: "perm_life_review",
      priority: 72,
      title: "Run a calm, independent review of your existing permanent life policy (never cancel blindly)",
      why: "Existing policies can carry surrender penalties, taxable policy gains, or valuable grandfathered features — an independent review shows whether to keep, make paid-up, or restructure.",
      nextStep: "Ask the insurer for an in-force illustration and ACB/CSV statement, then review with an advice-only CFP.",
      tag: "perm_ins",
    });
  }

  const q51 = getArr(a, "q51");
  const hasWill = q51.some((x: string) => x.startsWith("Current will"));
  const hasPOA = q51.some((x: string) => x.startsWith("Powers of Attorney"));
  const hasCorpWill = q51.some((x: string) => x.startsWith("Secondary (corporate)"));
  if (!hasWill || !hasPOA) {
    score -= 10;
    tags.add("estate");
    actions.push({
      id: "wills_poa",
      priority: 94,
      title: "Put up-to-date wills, Powers of Attorney, and TFSA successor-holder designations in place",
      why: "Roughly half of Canadian adults lack a valid will, leaving families facing court delays, unintended guardianship, and avoidable tax friction.",
      nextStep: "Book an estate lawyer using the Lawyer Question Sheet below — and verify 'successor holder' (not just beneficiary) on every spousal TFSA.",
      tag: "estate",
    });
  } else if (corp && !hasCorpWill) {
    score -= 5;
    tags.add("estate");
    actions.push({
      id: "dual_will",
      priority: 81,
      title: "Ask an estate lawyer about a secondary corporate will & post-mortem pipeline plan",
      why: "A dual will can legally bypass ~1.5% Ontario probate on private company shares, and post-mortem tax planning prevents double taxation of corporate assets at death.",
      nextStep: "Bring the Estate/Corporate Lawyer Question Sheet to your next review.",
      tag: "estate",
    });
  }

  // 7. Debt & Life Alignment
  if (getArr(a, "q24").includes("Credit cards carried month-to-month")) {
    score -= 12;
    actions.push({
      id: "cc_debt",
      priority: 99,
      title: "Eliminate high-interest credit card debt immediately",
      why: "Paying off ~20% credit card debt delivers a guaranteed 20% after-tax return — unbeatable by any investment.",
      nextStep: "Direct all surplus cash above emergency reserves to zeroing out credit card balances first.",
      tag: "happiness",
    });
  }
  if (getStr(a, "q3") === "Stressed, burned out, or stuck" || getStr(a, "q4") === "Consistently time-poor" || getStr(a, "q4") === "Completely maxed out") {
    score -= 4;
    tags.add("happiness");
    actions.push({
      id: "buy_time",
      priority: 75,
      title: "Use a slice of your surplus to buy back time & mental bandwidth",
      why: "Research (Whillans et al., 2017; Killingsworth et al., 2023) shows buying back time boosts day-to-day well-being far more than chasing another income jump.",
      nextStep: "Identify 1–2 recurring chores or work drains you can delegate or drop this quarter.",
      tag: "happiness",
    });
  }
  if (partnered && (getStr(a, "q7") === "Probably not — most of it lives in my head" || getStr(a, "q7") === "No — they'd be starting from scratch")) {
    score -= 4;
    tags.add("estate");
    actions.push({
      id: "continuity_doc",
      priority: 77,
      title: "Create a 2-page 'In Case of Emergency' continuity guide for your partner",
      why: "If you were unavailable for 6 months, your partner shouldn't have to hunt for accounts, passwords, insurance policies, or advisor contacts.",
      nextStep: "List all institutions, account types, CPA/lawyer/planner contacts, and store securely with your partner.",
      tag: "estate",
    });
  }

  score = Math.max(15, Math.min(100, Math.round(score)));
  const band: "green" | "yellow" | "red" = score >= 75 ? "green" : score >= 45 ? "yellow" : "red";
  const bandHeadline =
    band === "green"
      ? "You're doing really well — stay the course"
      : band === "yellow"
      ? "Solid foundation — a few high-leverage gaps worth tightening"
      : "Meaningful leaks or blind spots — high upside from fixing the basics first";
  const bandDetail =
    band === "green"
      ? "Your core habits, cost control, and structure are in great shape. This score reflects the quality of your decisions and setup — never whether you are 'ready to retire.'"
      : band === "yellow"
      ? "You have strong building blocks in place. Fixing the Top 3 items below could add tens or hundreds of thousands of dollars in lifetime after-tax wealth and peace of mind."
      : "Don't be discouraged — the biggest wins in Canadian personal finance (fees, tax wrappers, insurance, and estate basics) are straightforward to fix once you see them clearly.";

  actions.sort((x: ActionItem, y: ActionItem) => y.priority - x.priority);
  for (const act of actions) {
    const lk = ACTION_LINKS[act.id];
    if (lk) {
      act.linkLabel = lk.linkLabel;
      if (lk.linkUrl) act.linkUrl = lk.linkUrl;
      if (lk.sheet) act.sheet = lk.sheet;
    }
  }
  const top3 = actions.slice(0, 3);

  // LIFETIME DOLLAR-COST ESTIMATES (with explicit transparent formulas)
  const costEstimates: CostEstimate[] = [];
  const horizonYrs = Math.max(12, Math.min(30, 82 - age));
  const excessFee = Math.max(0, feePct - 0.22);
  if (excessFee >= 0.45 && totalGross > 25000) {
    const grossR = 0.055; // 5.5% real/nominal conservative blended growth for illustration
    const lowR = grossR - 0.0022;
    const highR = grossR - feePct / 100;
    const fvLow = totalGross * Math.pow(1 + lowR, horizonYrs) + annualSavings * ((Math.pow(1 + lowR, horizonYrs) - 1) / lowR);
    const fvHigh = totalGross * Math.pow(1 + highR, horizonYrs) + annualSavings * ((Math.pow(1 + highR, horizonYrs) - 1) / highR);
    const drag = Math.max(0, Math.round(fvLow - fvHigh));
    costEstimates.push({
      title: "Investment Fee Drag (~" + feePct.toFixed(2) + "% vs. 0.22% All-in-One ETF)",
      lifetimeCost: drag,
      summary: "Compounding an extra " + excessFee.toFixed(2) + "%/yr in fees over " + horizonYrs + " years on your current " + fmtMoney(totalGross) + " portfolio and " + fmtMoney(annualSavings) + "/yr contributions.",
      formula:
        "FV(low fee 0.22%) − FV(current " +
        feePct.toFixed(2) +
        "%) over " +
        horizonYrs +
        " yrs at 5.5% gross annual return: " +
        fmtMoney(fvLow) +
        " − " +
        fmtMoney(fvHigh) +
        " = " +
        fmtMoney(drag) +
        ".",
    });
  }

  if (showRetirementQs(a) && (getStr(a, "q46") === "Take CPP early (age 60–64)" || getStr(a, "q46") === "Start around age 65" || getStr(a, "q46") === "Haven't decided yet")) {
    const early = getStr(a, "q46") === "Take CPP early (age 60–64)";
    const baseAnnualCpp = Math.round(17000 * cppMult * (partnered ? 1.8 : 1.0));
    // Comparing cumulative real payouts to age 90: taking at 60 (0.64x for 30 yrs = 19.2x) vs 70 (1.42x for 20 yrs = 28.4x -> +9.2x); at 65 (1.0x for 25 yrs = 25x) vs 70 (28.4x -> +3.4x)
    const multDiff = early ? 9.2 : 3.4;
    const cppGap = Math.round(baseAnnualCpp * multDiff * 0.85);
    costEstimates.push({
      title: early ? "Taking CPP Early (Age 60–64) vs. Delaying to 70" : "Starting CPP at 65 vs. Delaying to 70 (to Age 90)",
      lifetimeCost: cppGap,
      summary: "Forgone cumulative inflation-indexed after-tax CPP income if you live to age 90 — close to the median for someone already 65 (FP Canada: 50% of 65-year-old men reach 89, women 91, and at least one of a 65-year-old couple reaches 94), not the ~82 life expectancy at birth people often anchor on.",
      formula:
        "Est. age-65 household CPP (" +
        fmtMoney(baseAnnualCpp) +
        "/yr) × " +
        multDiff.toFixed(1) +
        " net cumulative-year multiplier to age 90 × 0.85 after-tax factor = " +
        fmtMoney(cppGap) +
        " (in today's dollars). Why measure to age 90: FP Canada's 2026 survival table for someone already 65 puts the 50% mark at 89 (man), 91 (woman) and 94 (at least one of a male/female couple), and the 25% mark at 94 / 96 / 98. Measuring only to a breakeven near 82 (roughly life expectancy at birth) misses the years the larger, inflation-indexed cheque is most valuable.",
    });
  }

  if (corp && opcoVal > 50000 && getStr(a, "q45") === "Haven't mapped out an exit or purification plan yet") {
    // Losing $1.25M LCGE per qualifying shareholder (~$320k tax per shareholder at ~50% cap gains * ~51% top marginal)
    const shareholders = getArr(a, "q44").includes("My spouse") ? 2 : 1;
    const lcgeTax = shareholders * 320000;
    costEstimates.push({
      title: "Unpurified OpCo Losing the $1.25M Lifetime Capital Gains Exemption",
      lifetimeCost: lcgeTax,
      summary: "Potential extra tax at business sale if passive assets (" + fmtMoney(opcoVal) + ") disqualify QSBC status for " + shareholders + " shareholder(s).",
      formula:
        shareholders +
        " qualifying shareholder(s) × $1,250,000 LCGE × 50% capital-gains inclusion × ~51.2% top marginal tax rate ≈ " +
        fmtMoney(lcgeTax) +
        ".",
    });
  }

  if (nonRegGross > 20000 && (q34 === "Neither is maxed yet" || q34 === "TFSA is maxed, RRSP has room" || q34 === "RRSP is maxed, TFSA has room")) {
    // ~0.9%/yr annual tax drag on taxable dividends/rebalancing over 20 years on up to $100k sheltered
    const movable = Math.min(nonRegGross, partnered ? 120000 : 60000);
    const drag = Math.round(movable * (Math.pow(1.055, 20) - Math.pow(1.046, 20)));
    costEstimates.push({
      title: "Holding Taxable Investments While Registered Room Sits Open",
      lifetimeCost: drag,
      summary: "Estimated 20-year compounding tax drag on " + fmtMoney(movable) + " left in non-registered accounts instead of TFSA/RRSP.",
      formula:
        fmtMoney(movable) +
        " × [(1.055)^20 − (1.046)^20] (assuming ~0.9%/yr ongoing dividend & rebalancing tax drag over 20 yrs) = " +
        fmtMoney(drag) +
        ".",
    });
  }

  // 4 PRINTABLE GO-TO PROFESSIONAL QUESTION SHEETS
  const spouseTailored: string[] = [];
  if (getStr(a, "q6") !== "Very aligned — we talk openly and want similar things") {
    spouseTailored.push("Where do our instincts on saving vs. spending differ most — and what feels like 'enough' after-tax spending (" + fmtMoney(spending) + "/yr) for both of us?");
  }
  if (getStr(a, "q7") !== "Yes — everything is documented and shared") {
    spouseTailored.push("If one of us were unavailable for 6 months, do we both know where every account, insurance policy, password manager, and advisor contact lives?");
  }
  if (kids) {
    spouseTailored.push("What money principles do we want our kids to see us model (saving, compounding, generosity) — and how do we feel about giving while alive vs. leaving an estate?");
  }
  if (getStr(a, "q4") === "Consistently time-poor" || getStr(a, "q4") === "Completely maxed out") {
    spouseTailored.push("What 1–2 chores or work drains could we pay to outsource this year to buy back family time and mental energy?");
  }

  const cpaTailored: string[] = [];
  if (corp) {
    cpaTailored.push("Can you walk me through our current corporate notional account balances (ERDTOH, NERDTOH, CDA, GRIP) and how much refundable tax we can unlock this year?");
    cpaTailored.push("Given our typical corporate cash flows, what exact mix of T4 salary (for RRSP/CPP room) vs. dividends minimizes our lifetime combined corporate + personal tax rate?");
    if (opcoVal > 0) {
      cpaTailored.push("Our OpCo holds ~" + fmtMoney(opcoVal) + " in passive investments — what is our 24-month purification roadmap to keep our $1.25M+ LCGE eligibility intact?");
    }
    cpaTailored.push("Are we approaching the $50,000 passive-income grind on our small business deduction, and is our HoldCo overhead (~$2k–$5k/yr) still earning its keep?");
  }
  if (franchise) {
    cpaTailored.push("Franchise / franchisor accounts: can you reconcile the exact retained earnings, store equity, and any holdbacks sitting with our franchisor (or major vendor) to our corporate balance sheet?");
    cpaTailored.push("Is there any outstanding money on the table — unpaid rebates, bonuses, adjustments, or exit credits — that we have earned but not yet received or recorded?");
    cpaTailored.push("Is there any over-performance we have earned that is not yet reflected on our balance sheet (accrued or earned upside missing from the current financial statements)?");
  }
  if (nonRegGross > 0) {
    cpaTailored.push("Are our personal non-registered Adjusted Cost Bases (ACB) accurately tracked (including reinvested ETF distributions and return of capital) so we don't overpay capital gains tax?");
  }
  if (showRetirementQs(a)) {
    cpaTailored.push("How should we coordinate RRSP meltdowns in lower-income years before age 71 so we smooth lifetime tax brackets and avoid OAS clawbacks?");
  }

  const plannerTailored: string[] = [];
  if (feePct >= 0.9) {
    plannerTailored.push("What is my exact all-in annual cost in dollars (advisor fee + underlying fund MERs + trading/admin fees — estimated here at ~" + feePct.toFixed(2) + "%/yr)?");
  }
  if (showRetirementQs(a)) {
    plannerTailored.push("Can you model our full multi-decade withdrawal sequence across RRSP/RRIF, TFSA, Non-Reg" + (corp ? ", and HoldCo/OpCo" : "") + " — plus delaying CPP & OAS to age 70 — to minimize our lifetime tax rate?");
  }
  if (q50 !== "No — I only use term life (or self-insure)") {
    plannerTailored.push("Can you run an independent, non-commissioned comparison of permanent life insurance (stress-tested at −1% and −2% dividend scales) vs. term life + low-cost ETFs?");
  }
  if (hasOrConsideringPE(a)) {
    plannerTailored.push("How do the net-of-fee time-weighted returns, leverage, and redemption gates of private-market funds compare against liquid public index ETFs for our plan?");
  }

  const lawyerTailored: string[] = [];
  if (!hasWill || !hasPOA) {
    lawyerTailored.push("We need up-to-date wills and separate Powers of Attorney for both property/finances and personal care — what guardianship, executor, and backup decisions should we prepare?");
  }
  if (corp) {
    lawyerTailored.push("Should we put a secondary (corporate) will in place for our private company shares to avoid probate (~1.5% in Ontario), and coordinate with our CPA on a post-mortem pipeline / s. 164(6) plan to prevent double taxation?");
    lawyerTailored.push("Does our current share structure (" + (getArr(a, "q44").join(", ") || "private corp") + ") support TOSI compliance, creditor protection, and LCGE multiplication — or should we consider an estate freeze or family trust?");
  }
  if (kids) {
    lawyerTailored.push("Should our wills include testamentary trusts or staged inheritance ages for our kids, and who should act as trustee vs. guardian?");
  }

  const sheets: MeetingSheet[] = [
    {
      id: "spouse",
      title: "1. Spouse / Partner Conversation Sheet",
      roleNote: "Align on what a good life looks like before optimizing spreadsheets.",
      goalSummary: "Shared after-tax target: " + fmtMoney(spending) + "/yr · Projected exit runway: " + (yearsToExit === 0 ? "Already retired / FI" : yearsToExit + " yrs"),
      tailored: spouseTailored,
      standard: [
        "If money were completely handled tomorrow, what would each of us keep doing, cut back, or start?",
        "What does our ideal legacy look like — giving while alive (helping family/causes now) vs. leaving a lump sum at death?",
        "How comfortable are we both with a 35% market drop — and what spending cuts (10%–20%) would feel painless if needed?",
        "Let's pick one evening this month to build/update our 2-page 'In Case of Emergency' folder together.",
        "If the partner who manages the money became unable to—permanently or due to cognitive decline—who steps in, and should we line up a trusted advisor or written handoff plan now while we're still sharp?",
      ],
    },
    {
      id: "cpa",
      title: "2. Accountant (CPA) Meeting Sheet",
      roleNote: "Focus on lifetime tax-rate smoothing — not just minimizing this April's tax bill.",
      goalSummary: "Current gross investable assets: " + fmtMoney(totalGross) + " · Estimated after-tax spendable value: " + fmtMoney(totalAfterTax),
      tailored: cpaTailored,
      ...(franchise
        ? {
            extraHeading: "Franchise Owners: Balances & Money on the Table",
            extra: [
              "What exactly is our retained earnings / store equity / holdback balance held with the franchisor, and does it match what our books show?",
              "Are any rebates, bonuses, retroactive adjustments, or exit credits owed to us but not yet paid or recorded?",
              "Have we over-performed in a way that is not yet reflected on the balance sheet (earned upside not yet accrued)?",
              "Which franchisor statements or reports should we request each year so these balances are reconciled with our CPA?",
            ],
          }
        : {}),
      standard: [
        "Looking 10–20 years ahead (not just this tax year), what is our projected lifetime marginal tax rate, and where can we smooth income across brackets?",
        "Are we using every available income-splitting lever legally available to us (pension splitting after 65, spousal RRSPs, CPP sharing, or family-business rules)?",
        "If we donate to charity, should we donate appreciated securities in-kind (personally or via HoldCo for CDA credit) instead of cash?",
        "What tax surprises could hit our estate on the second spouse's death (deemed disposition of RRIFs, cottages, or corporate shares)?",
      ],
    },
    {
      id: "planner",
      title: "3. Questions for Your Certified Financial Planner (CFP®)",
      roleNote: "A real CFP® optimizes the ENTIRE lifecycle of your money — lifetime tax rates, withdrawal sequencing, CPP/OAS, insurance, legacy & trust strategies — not just picking investments.",
      goalSummary: "Estimated after-tax target: " + fmtMoney(targetAfterTaxLow) + " – " + fmtMoney(targetAfterTaxHigh) + " · Est. all-in fee: ~" + feePct.toFixed(2) + "%/yr",
      tailored: plannerTailored,
      standard: [
        "Do you build full lifetime tax-optimization and withdrawal-order plans (RRSP meltdown, TFSA, Non-Reg, HoldCo, CPP/OAS deferral) — or mainly manage investments?",
        "How are you paid (advice-only flat fee, hourly, % of AUM, or product commissions), and what conflicts of interest exist (including plain life annuities vs. AUM)?",
        "Can you stress-test our plan against 2.5%–3.0% global safe withdrawal rates, early retirement bear markets, and living to age 95?",
        "How do you coordinate with our CPA and estate lawyer on legacy, charitable giving, and trust strategies?",
        "How have you assessed our capacity for risk separately from our emotional tolerance—looking at our timeline, income stability, withdrawal rate, and any large planned withdrawals?",
      ],
      extraHeading: "Choosing or Reviewing Your Advisor",
      extra: [
        "What is your investment philosophy—and your firm's? (Listen for market-beating or stock-picking claims.)",
        "Are you a fiduciary, and will you confirm that in writing?",
        "What are your credentials (CFP/QAFP, CFA/CIM), and do you work solo or with a team who covers us if you leave?",
        "Will you push back if we're about to make a decision against our own interest?",
        "What are you licensed to sell, and do you earn anything from products you recommend?" + (corp ? " How many incorporated clients do you serve, and how do you model corporate investments?" : ""),
      ],
      footerTip: "Before hiring, run a free 5-minute background check on CIRO's AdvisorReport.",
      footerTipUrl: "https://www.ciro.ca/advisor-report-search",
      footerTipLinkLabel: "CIRO AdvisorReport →",
    },
    {
      id: "lawyer",
      title: "4. Estate & Corporate Lawyer Meeting Sheet",
      roleNote: "Protect your family from probate delays, unintended tax hits, and incapacity chaos.",
      goalSummary: "Projected age-90 after-tax legacy range: " + fmtMoney(legacyLowAge90) + " – " + fmtMoney(legacyHighAge90),
      tailored: lawyerTailored,
      standard: [
        "Do our wills, Powers of Attorney (property + personal care), and registered-account beneficiary / TFSA 'successor holder' designations all match without conflicting?",
        "Are there any assets (joint accounts, cottages, business shares, US-situs stocks) that could trigger unexpected probate fees, estate disputes, or cross-border estate tax?",
        "When does an inter-vivos or testamentary trust actually make sense for our family — and what are the ongoing T3 trust filing costs?",
        "Who is named as our executor and attorney for property—have we actually told them, are they willing and able to handle it, and would a co-executor or corporate executor make sense?",
        "Do our named beneficiaries line up with our will—could the tax bill on our RRSPs/RRIFs land on the estate while the named beneficiary gets the full payout? And if any account is joint with an adult child, is there a written declaration of trust?",
        "How often should we review these documents (e.g., every 3–5 years or after any major tax/family/business change)?",
      ],
    },
  ];

  // Tailored reading & listening: only the 1-2 most impactful links, matched to the Top 3 blind spots.
  const orderedTags: string[] = [];
  for (const act of top3) {
    const t = ACTION_RESOURCE_TAG[act.id] || act.tag;
    if (!orderedTags.includes(t)) orderedTags.push(t);
  }
  for (const t of Array.from(tags)) {
    if (!orderedTags.includes(t)) orderedTags.push(t);
  }
  for (const t of ["investing", "happiness"]) {
    if (!orderedTags.includes(t)) orderedTags.push(t);
  }
  const resources: ResourceItem[] = [];
  for (const t of orderedTags) {
    if (resources.length >= 2) break;
    const r = RESOURCE_CATALOG.find((x: ResourceItem) => x.tag === t);
    if (r && !resources.some((x: ResourceItem) => x.href === r.href)) resources.push(r);
  }

  // Tailored free calculators: strictly 1–2, matched to the visitor's situation.
  const calculators: CalculatorItem[] = [];
  const highFees = feePct >= 0.9;
  const nearOrInRetirement = showRetirementQs(a);
  if (corp) {
    calculators.push({
      ...CALC_LD_CORP,
      why: "You own a Canadian private corporation — " + CALC_LD_CORP.why.charAt(0).toLowerCase() + CALC_LD_CORP.why.slice(1),
    });
    if (nearOrInRetirement) {
      calculators.push({ ...CALC_FICALC, why: "You're within about 10 years of retirement or already there — " + CALC_FICALC.why.charAt(0).toLowerCase() + CALC_FICALC.why.slice(1) });
    } else if (highFees) {
      calculators.push({ ...CALC_LD_FEE, why: "Your estimated all-in investment cost is ~" + feePct.toFixed(2) + "%/yr — " + CALC_LD_FEE.why.charAt(0).toLowerCase() + CALC_LD_FEE.why.slice(1) });
    }
  } else if (nearOrInRetirement) {
    calculators.push({ ...CALC_FICALC, why: "You're retired, close to retirement, or planning drawdown — " + CALC_FICALC.why.charAt(0).toLowerCase() + CALC_FICALC.why.slice(1) });
    calculators.push(CALC_LD_DRAWDOWN);
  } else if (highFees) {
    calculators.push({ ...CALC_LD_FEE, why: "Your estimated all-in investment cost is ~" + feePct.toFixed(2) + "%/yr — " + CALC_LD_FEE.why.charAt(0).toLowerCase() + CALC_LD_FEE.why.slice(1) });
    calculators.push(CALC_FICALC);
  } else {
    calculators.push({ ...CALC_FICALC, why: "A simple way to see how different savings and withdrawal paths hold up across history. " + CALC_FICALC.why });
  }

  // Build full plain-text summary
  // TAILORED AI RESEARCH PROMPTS (3–5, matched to the visitor's blind spots)
  const retire = showRetirementQs(a);
  const household = partnered ? "a Canadian couple" : "a single Canadian";
  const ctx =
    "Context: I am " + household + ", age " + age + ", in " + (getStr(a, "q17") || "the accumulation") +
    " stage; household income about " + fmtMoney(income) + "/yr; target retirement spending about " + fmtMoney(spending) +
    "/yr after tax; investable assets about " + fmtMoney(totalGross) + " gross (~" + fmtMoney(totalAfterTax) + " after estimated tax)" +
    (corp ? "; I own a Canadian private corporation" : "") + ".";
  const tail = " Please explain in plain English, show any math, cite Canadian sources (CRA, FP Canada, peer-reviewed research) where you can, and flag anything I should verify with a Canadian CPA or lawyer.";
  const candidates: { p: AiPrompt; hit: boolean }[] = [
    {
      hit: feePct >= 0.9,
      p: {
        id: "fees",
        title: "Fee drag over your lifetime",
        why: "Your estimated all-in investment cost is ~" + feePct.toFixed(2) + "%/yr.",
        prompt: ctx + " My estimated all-in investment cost (advisor fee + fund MERs) is about " + feePct.toFixed(2) + "%/yr. Compare this with a low-cost all-in-one ETF portfolio (~0.2%/yr): what is the dollar difference over " + Math.max(10, yearsToExit + 20) + " years at a 5.5% gross return? What services am I actually paying for, and what questions should I ask my provider to confirm my true all-in cost?" + tail,
      },
    },
    {
      hit: retire && getStr(a, "q46") !== "Delay both to age 70 (for +42% CPP and +36% OAS inflation-indexed income)",
      p: {
        id: "cpp",
        title: "CPP & OAS timing and how long you may live",
        why: "Your CPP/OAS plan: " + (getStr(a, "q46") || "not answered") + ".",
        prompt: ctx + " My current plan for CPP/OAS is: " + (getStr(a, "q46") || "undecided") + ". Explain the trade-offs of starting CPP and OAS at 60, 65, or 70, including the statutory adjustments and wage-growth indexing. Use conditional life expectancy rather than life expectancy at birth: FP Canada's 2026 table gives a 65-year-old a 50% chance of reaching 89 (man) / 91 (woman) / 94 for at least one of a couple, and a 25% chance of reaching 94 / 96 / 98. Why does a breakeven analysis around age 82 understate the insurance value of delaying, and which exceptions (health, GIS, OAS clawback, no bridge funds) would change the answer for me?" + tail,
      },
    },
    {
      hit: corp,
      p: {
        id: "corp",
        title: "Corporate passive income tax & LCGE purification",
        why: "You own a Canadian private corporation.",
        prompt: ctx + " My OpCo holds about " + fmtMoney(opcoVal) + " and my HoldCo about " + fmtMoney(holdcoVal) + " in investments. Explain how passive investment income is taxed inside a Canadian private corporation (~50% upfront, partially refundable via RDTOH), the $50,000 passive-income grind on the small business deduction, and how notional accounts (RDTOH, CDA, GRIP) work. Then explain the LCGE qualification tests (>90% active assets at sale, >50% over the prior 24 months) and what 'purification' involves, and what questions I should bring to my CPA." + tail,
      },
    },
    {
      hit: franchise,
      p: {
        id: "franchise",
        title: "Franchise balances & money on the table",
        why: "You indicated franchise or franchisor/vendor accounts.",
        prompt: ctx + " My business is a franchise (or holds balances with a franchisor or major vendor). What records should I ask for to confirm the retained earnings, store equity, and holdbacks sitting with the franchisor, and how should those appear on my corporate balance sheet? How can I check for unpaid rebates, bonuses, adjustments, or exit credits, and for over-performance I have earned that is not yet reflected on my balance sheet? Give me a checklist to review with my CPA." + tail,
      },
    },
    {
      hit: nonRegGross > 0 || (retire && (getStr(a, "q47") === "Haven't mapped out a drawdown or account-withdrawal order yet" || getStr(a, "q47").startsWith("Fixed"))),
      p: {
        id: "drawdown",
        title: "Non-registered ACB & RRSP meltdown order",
        why: "You hold non-registered investments or haven't mapped a withdrawal order.",
        prompt: ctx + " My non-registered investments are about " + fmtMoney(nonRegGross) + " (ACB about " + fmtMoney(nonRegAcb) + ") and my RRSP/RRIF balances about " + fmtMoney(rrspGross) + ". Explain how Adjusted Cost Base works for Canadian ETFs (including reinvested distributions and return of capital), and how an RRSP meltdown in lower-income years before 71 interacts with OAS clawback and the RRIF minimums. What withdrawal order across RRSP/RRIF, TFSA, non-registered" + (corp ? ", and HoldCo" : "") + " tends to minimize lifetime tax for someone like me?" + tail,
      },
    },
    {
      hit: q50 !== "" && q50 !== "No — I only use term life (or self-insure)",
      p: {
        id: "perm_ins",
        title: "Stress-testing permanent life insurance",
        why: "You own, or are considering, permanent life insurance.",
        prompt: ctx + " Regarding permanent life insurance, my situation is: " + q50 + ". Help me stress-test a whole life or universal life policy against buying term life and investing the difference in low-cost ETFs. Explain internal fees, policy taxes, dividend-scale risk (including -1% and -2% scenarios), the effect of living longer on the after-tax return at death, lapse rates, and borrowing against the policy. For a corporate-owned policy, explain the capital dividend account credit at death. What documents should I request, and what should I ask an independent, non-commissioned reviewer?" + tail,
      },
    },
    {
      hit: !hasWill || !hasPOA,
      p: {
        id: "estate",
        title: "Wills, powers of attorney & beneficiary basics",
        why: "Your will or powers of attorney may not be up to date.",
        prompt: ctx + " I want to get my estate basics in order in Canada" + (corp ? " (including a possible secondary corporate will for private company shares)" : "") + ". Explain what a will, powers of attorney for property and for personal care, and beneficiary vs. successor-holder designations on TFSAs and RRSPs each do, what happens if I die without a will in my province, and what questions to bring to an estate lawyer." + tail,
      },
    },
    {
      hit: true,
      p: {
        id: "target",
        title: "Your after-tax savings target",
        why: "Your estimated after-tax target is " + fmtMoney(targetAfterTaxLow) + " – " + fmtMoney(targetAfterTaxHigh) + ".",
        prompt: ctx + " This checkup estimated my after-tax savings target at about " + fmtMoney(targetAfterTaxLow) + " – " + fmtMoney(targetAfterTaxHigh) + ", based on a 3.0%–3.5% net withdrawal of the spending gap left after CPP/OAS and any pension. Walk me through how that target is built, why after-tax (not gross) savings matter across TFSA, RRSP, non-registered" + (corp ? ", and corporate" : "") + " accounts, and how flexible spending and a long planning horizon change the number." + tail,
      },
    },
    {
      hit: true,
      p: {
        id: "behaviour",
        title: "Staying the course through market drops",
        why: "Behaviour drives more outcomes than product choice.",
        prompt: ctx + " Explain the evidence on investor behaviour during market declines: how often diversified stock markets have fallen 20%+, how long recoveries have taken historically, and what simple rules (automatic contributions, rebalancing, a written plan) help people avoid selling low. How should my asset mix reflect my own ability and willingness to take risk?" + tail,
      },
    },
  ];
  const aiPrompts: AiPrompt[] = [];
  for (const c of candidates) {
    if (c.hit && aiPrompts.length < 5) aiPrompts.push(c.p);
  }
  // Ensure at least 3 prompts even for very clean profiles
  for (const c of candidates) {
    if (aiPrompts.length >= 3) break;
    if (!aiPrompts.some((x: AiPrompt) => x.id === c.p.id) && (c.p.id === "cpp" ? retire : true)) aiPrompts.push(c.p);
  }

  const summaryLines = [
    "LIFETIME PURPOSE — CANADIAN FINANCIAL HEALTH CHECKUP SUMMARY",
    "Score: " + score + "/100 (" + band.toUpperCase() + " — " + bandHeadline + ")",
    "Household: " + (getStr(a, "q5") || "Not specified") + " | Age: " + age + (partnered && getNum(a, "q16_partner_age") ? " & " + getNum(a, "q16_partner_age") : ""),
    "After-Tax Spending Target: " + fmtMoney(spending) + "/yr | Runway: " + (runway || "Not specified"),
    "Gross Investable Wealth: " + fmtMoney(totalGross) + " | Est. After-Tax Spendable: " + fmtMoney(totalAfterTax),
    "Approx. After-Tax Target (3.0%–3.5% net after CPP/OAS/DB): " + fmtMoney(targetAfterTaxLow) + " – " + fmtMoney(targetAfterTaxHigh),
    "Est. All-In Investment Fee: ~" + feePct.toFixed(2) + "%/yr",
    "Projected Age-90 Legacy Range: " + fmtMoney(legacyLowAge90) + " – " + fmtMoney(legacyHighAge90),
    "",
    "TOP 3 HIGHEST-IMPACT MOVES:",
    ...top3.map((item: ActionItem, idx: number) => (idx + 1) + ". " + item.title + " — " + item.nextStep),
    "",
    ...(costEstimates.length > 0
      ? [
          "LIFETIME DOLLAR-COST ESTIMATES:",
          ...costEstimates.map((c: CostEstimate) => "- " + c.title + ": " + fmtMoney(c.lifetimeCost)),
          "",
        ]
      : []),
    ...(getStr(a, "q52") ? ["NOTE FROM RESPONDENT:", getStr(a, "q52"), ""] : []),
    "Generated via Lifetime Purpose (https://lifetimepurpose.ca/)",
    "",
    "DISCLAIMER: This summary is for general educational and discussion purposes only. It is not personalized financial, investment, tax, accounting, insurance, or legal advice. Do not act on it without review by your own qualified, licensed Canadian professionals. Lifetime Purpose accepts no liability for decisions made after using this material.",
  ];
  const summaryText = summaryLines.join("\n");
  return {
    score,
    band,
    bandHeadline,
    bandDetail,
    estAllInFeePct: feePct,
    afterTax: {
      tfsaGross,
      rrspGross,
      nonRegGross,
      nonRegAcb,
      corpGross,
      corpAcb,
      totalGross,
      tfsaAfterTax,
      rrspAfterTax,
      nonRegAfterTax,
      corpAfterTax,
      totalAfterTax,
      annualSpendingTarget: spending,
      estCppOasAnnual,
      dbPensionAnnual,
      netGapFromPortfolio,
      targetAfterTaxLow,
      targetAfterTaxHigh,
      yearsToExit,
      projectedAfterTaxAtExit,
      legacyLowAge90,
      legacyHighAge90,
      impliedSavingsRatePct,
    },
    top3,
    allActions: actions,
    costEstimates,
    sheets,
    resources,
    aiPrompts,
    showLongevityNote: retire,
    franchiseCheck: franchise,
    summaryText,
    calculators,
    riskCapacity: { answered: rcAnswered, pillars: rcPillars, low: rcLow, aggressive: rcHighEquity || rcHighTolerance, mismatch: rcMismatch },
  };
}
