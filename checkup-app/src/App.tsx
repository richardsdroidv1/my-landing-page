import { Fragment, useEffect, useMemo, useState, type ChangeEvent, type CSSProperties, type ReactNode } from "react";
import {
  trackCheckupComplete,
  trackCheckupQuestionStep,
  trackCheckupStart,
  trackLockedSummarySent,
  trackOnePagerPrint,
} from "./analytics";
import { CONTACT_EMAIL, SUBMIT_ENDPOINT } from "./config";
import {
  FRANCHISE_OPTIONS,
  QUESTIONS,
  SAMPLE_PROFILES,
  SECTION_NAMES,
  ADVICE_ONLY_PLANNERS,
  AUM_PROVIDERS,
  getArr,
  getBool,
  getNum,
  getStr,
  hasCorp,
  isPartnered,
  type Answers,
  type QuestionDef,
  type SampleProfile,
} from "./data";
import {
  computeReport,
  fmtMoney,
  type ActionItem,
  type AiPrompt,
  type CostEstimate,
  type MeetingSheet,
} from "./engine";
import type { CalculatorItem, ResourceItem } from "./data";
import { theme, type Theme } from "./theme";
import {
  BulletList,
  Button,
  Callout,
  Divider,
  LinkCards,
  Metrics,
  NumberedList,
  Page,
  Section,
  Segmented,
  Status,
  PRINT_DISCLAIMER,
  SUMMARY_DISCLAIMER,
  Table,
  Text,
} from "./ui";


function MiniChart({ kind, theme }: { kind: "happiness" | "fees" | "swr"; theme: Theme }) {
  const c0 = theme.dataviz.categorical[0];
  const c1 = theme.dataviz.categorical[1];
  const c2 = theme.dataviz.categorical[2];
  const muted = theme.text.secondary;
  const border = theme.border.default;
  const boxStyle: CSSProperties = {
    border: "1px solid " + border,
    borderRadius: 0,
    padding: 12,
    marginTop: 10,
    background: theme.bg.subtle,
  };

  if (kind === "happiness") {
    return (
      <div style={boxStyle}>
        <div style={{ fontSize: 12, fontWeight: 600, color: theme.text.primary, marginBottom: 6 }}>
          Income Doubling vs. Emotional Well-Being (~0.1 SD per doubling · Killingsworth et al., 2023)
        </div>
        <svg viewBox="0 0 360 110" style={{ width: "100%", height: "auto", display: "block" }}>
          <line x1="36" y1="88" x2="340" y2="88" stroke={border} strokeWidth="1" />
          <line x1="36" y1="16" x2="36" y2="88" stroke={border} strokeWidth="1" />
          <path d="M 46 76 Q 120 46, 200 36 T 330 24" fill="none" stroke={c0} strokeWidth="2.5" />
          <circle cx="65" cy="68" r="3.5" fill={c0} />
          <circle cx="145" cy="44" r="3.5" fill={c0} />
          <circle cx="235" cy="32" r="3.5" fill={c0} />
          <circle cx="325" cy="24" r="3.5" fill={c0} />
          <text x="65" y="102" fontSize="10" fill={muted} textAnchor="middle">$50k</text>
          <text x="145" y="102" fontSize="10" fill={muted} textAnchor="middle">$100k</text>
          <text x="235" y="102" fontSize="10" fill={muted} textAnchor="middle">$200k</text>
          <text x="325" y="102" fontSize="10" fill={muted} textAnchor="middle">$400k</text>
          <text x="230" y="18" fontSize="10" fill={muted}>+0.1 SD per doubling (modest once needs are met)</text>
        </svg>
      </div>
    );
  }

  if (kind === "fees") {
    return (
      <div style={boxStyle}>
        <div style={{ fontSize: 12, fontWeight: 600, color: theme.text.primary, marginBottom: 6 }}>
          25-Year Growth of $500,000 at 5.5% Gross Return by All-In Annual Fee
        </div>
        <svg viewBox="0 0 360 112" style={{ width: "100%", height: "auto", display: "block" }}>
          <text x="10" y="26" fontSize="11" fill={theme.text.primary}>0.22% ETF</text>
          <rect x="95" y="14" width="215" height="16" rx="0" fill={c0} />
          <text x="316" y="26" fontSize="11" fontWeight="600" fill={theme.text.primary}>$1.83M</text>

          <text x="10" y="58" fontSize="11" fill={theme.text.primary}>1.00% Fee</text>
          <rect x="95" y="46" width="177" height="16" rx="0" fill={c1} />
          <text x="278" y="58" fontSize="11" fontWeight="600" fill={theme.text.primary}>$1.50M</text>

          <text x="10" y="90" fontSize="11" fill={theme.text.primary}>2.10% Bank</text>
          <rect x="95" y="78" width="136" height="16" rx="0" fill={c2} />
          <text x="237" y="90" fontSize="11" fontWeight="600" fill={theme.text.primary}>$1.15M (−$680k)</text>
        </svg>
      </div>
    );
  }

  return (
    <div style={boxStyle}>
      <div style={{ fontSize: 12, fontWeight: 600, color: theme.text.primary, marginBottom: 6 }}>
        30-Year Safe Withdrawal Rate: Rigid US 4% vs. Global 38-Country Research
      </div>
      <svg viewBox="0 0 360 112" style={{ width: "100%", height: "auto", display: "block" }}>
        <text x="10" y="26" fontSize="11" fill={theme.text.primary}>US-Only 4%</text>
        <rect x="115" y="14" width="180" height="16" rx="0" fill={c2} />
        <text x="301" y="26" fontSize="11" fill={theme.text.primary}>4.0%</text>

        <text x="10" y="58" fontSize="11" fill={theme.text.primary}>Global Rigid</text>
        <rect x="115" y="46" width="113" height="16" rx="0" fill={c1} />
        <text x="234" y="58" fontSize="11" fill={theme.text.primary}>~2.3%–2.7%</text>

        <text x="10" y="90" fontSize="11" fill={theme.text.primary}>Flexible + CPP70</text>
        <rect x="115" y="78" width="165" height="16" rx="0" fill={c0} />
        <text x="286" y="90" fontSize="11" fontWeight="600" fill={theme.text.primary}>~3.5%–4.5%+</text>
      </svg>
    </div>
  );
}

function ScoreThermometer({
  score,
  band,
  headline,
  theme,
}: {
  score: number;
  band: "green" | "yellow" | "red";
  headline: string;
  theme: Theme;
}) {
  const fillX = Math.max(0, Math.min(100, score)) * 3.2;
  const toneColor =
    band === "green"
      ? theme.text.success
      : band === "yellow"
      ? theme.text.warning
      : theme.text.danger;

  return (
    <div
      style={{
        border: "1px solid " + theme.border.default,
        borderRadius: 0,
        padding: 18,
        background: theme.bg.subtle,
        marginBottom: 16,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
        <div>
          <div style={{ fontSize: 12, color: theme.text.secondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Canadian Financial Health Score
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: toneColor, marginTop: 2 }}>
            {headline}
          </div>
        </div>
        <div style={{ fontSize: 34, fontWeight: 700, color: theme.text.primary }}>
          {score}
          <span style={{ fontSize: 15, fontWeight: 500, color: theme.text.secondary }}> / 100</span>
        </div>
      </div>

      <svg viewBox="0 0 360 36" style={{ width: "100%", maxWidth: 520, height: "auto", marginTop: 12, display: "block" }}>
        <rect x="20" y="10" width="144" height="14" rx="0" fill={theme.text.danger} opacity="0.28" />
        <rect x="164" y="10" width="96" height="14" fill={theme.text.warning} opacity="0.32" />
        <rect x="260" y="10" width="80" height="14" rx="0" fill={theme.text.success} opacity="0.32" />
        <rect x="20" y="10" width={fillX} height="14" rx="0" fill={toneColor} />
        <circle cx={20 + fillX} cy="17" r="9" fill={theme.bg.base} stroke={toneColor} strokeWidth="3" />
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", maxWidth: 520, marginTop: 8, fontSize: 12, color: theme.text.secondary }}>
        <span>0 · Red (Fix Leaks)</span>
        <span>45 · Yellow (Tighten)</span>
        <span style={{ color: theme.text.success }}>75–100 · Green (Stay the Course)</span>
      </div>
    </div>
  );
}

function DollarField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  theme,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  placeholder?: string;
  hint?: string;
  theme: Theme;
}) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: theme.text.primary, marginBottom: 4 }}>{label}</div>
      {hint && <div style={{ fontSize: 12, color: theme.text.secondary, marginBottom: 4 }}>{hint}</div>}
      <input
        type="number"
        min={0}
        step={1000}
        value={value === 0 ? "" : String(value)}
        placeholder={placeholder || "0"}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          const parsed = Number(e.target.value);
          onChange(Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
        }}
        style={{
          width: "100%",
          maxWidth: 320,
          padding: "10px 12px",
          borderRadius: 0,
          border: "1px solid " + theme.border.strong,
          background: theme.bg.base,
          color: theme.text.primary,
          fontSize: 15,
          boxSizing: "border-box",
        }}
      />
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<"intro" | "quiz" | "results">("intro");
  const [answers, setAnswers] = useState<Answers>({});
  const [activeProfileLabel, setActiveProfileLabel] = useState<string>("");
  const [qIndex, setQIndex] = useState<number>(0);
  const [resultTab, setResultTab] = useState<"overview" | "sheets" | "resources">("overview");
  const [sheetTab, setSheetTab] = useState<"spouse" | "cpa" | "planner" | "lawyer">("spouse");
  const [printAllSheets, setPrintAllSheets] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedPromptId, setCopiedPromptId] = useState<string>("");
  const [ownCheckupCompleted, setOwnCheckupCompleted] = useState<boolean>(false);
  const [submitEmail, setSubmitEmail] = useState<string>("");
  const [questionsForRichard, setQuestionsForRichard] = useState<string>("");
  const [submitError, setSubmitError] = useState<string>("");
  const [lockedSent, setLockedSent] = useState<boolean>(false);
  const [copiedLocked, setCopiedLocked] = useState<boolean>(false);
  const [submitStatus, setSubmitStatus] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  const visibleQuestions = useMemo(
    () => QUESTIONS.filter((q: QuestionDef) => !q.showWhen || q.showWhen(answers)),
    [answers]
  );

  const safeIndex = Math.min(qIndex, Math.max(0, visibleQuestions.length - 1));
  const currentQ = visibleQuestions[safeIndex];

  const report = useMemo(() => computeReport(answers), [answers]);

  useEffect(() => {
    try {
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch {
      // scrolling is optional
    }
  }, [screen, qIndex, resultTab, sheetTab]);

  function setVal(key: string, val: string | string[] | number | boolean) {
    setAnswers((prev: Answers) => ({ ...prev, [key]: val }));
  }

  function toggleMulti(key: string, opt: string) {
    const curr = getArr(answers, key);
    if (opt.startsWith("None")) {
      setVal(key, curr.includes(opt) ? [] : [opt]);
      return;
    }
    const cleaned = curr.filter((x: string) => !x.startsWith("None"));
    if (cleaned.includes(opt)) {
      setVal(key, cleaned.filter((x: string) => x !== opt));
    } else {
      setVal(key, [...cleaned, opt]);
    }
  }

  function loadSample(p: SampleProfile) {
    setAnswers({ ...p.answers });
    setOwnCheckupCompleted(false);
    setLockedSent(false);
    setSubmitStatus("");
    setSubmitError("");
    setSubmitting(false);
    setActiveProfileLabel(p.label);
    setResultTab("overview");
    setScreen("results");
  }

  function startFresh() {
    setAnswers({});
    setOwnCheckupCompleted(false);
    setLockedSent(false);
    setSubmitStatus("");
    setSubmitError("");
    setSubmitting(false);
    setActiveProfileLabel("");
    setQIndex(0);
    setScreen("quiz");
    trackCheckupStart();
  }

  function copySummary() {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(report.summaryText);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(true);
    }
  }

  function copyPrompt(id: string, text: string) {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
      }
    } catch {
      // clipboard may be unavailable in restricted environments
    }
    setCopiedPromptId(id);
    setTimeout(() => setCopiedPromptId((cur: string) => (cur === id ? "" : cur)), 2500);
  }

  function triggerPrint() {
    if (resultTab === "sheets") {
      trackOnePagerPrint(printAllSheets ? "all" : sheetTab);
    }
    try {
      if (typeof window !== "undefined" && window.print) {
        window.print();
      }
    } catch {
      // ignore in restricted environments
    }
  }

  const optionBtnStyle = (selected: boolean): CSSProperties => ({
    display: "block",
    width: "100%",
    textAlign: "left",
    padding: "12px 14px",
    marginBottom: 8,
    borderRadius: 0,
    border: selected ? "2px solid " + theme.fill.accent : "1px solid " + theme.border.default,
    background: selected ? theme.fill.accentSubtle : theme.bg.base,
    color: theme.text.primary,
    fontSize: 14,
    fontWeight: selected ? 600 : 400,
    cursor: "pointer",
    boxSizing: "border-box",
  });

  // ── INTRO SCREEN ──────────────────────────────────────────────────────────
  if (screen === "intro") {
    return (
      <Page
        title="Lifetime Purpose — Canadian Financial Health Check"
        summary="A neutral, evidence-based Canadian checkup that skips what doesn't apply to you, covering life goals, fees, tax wrappers, corporations, drawdown, insurance, and estate readiness — ending with a printable Action Kit."
        width="column"
      >
        <Section heading="What You Get in ~10 Minutes">
          <Text>
            Most financial quizzes only ask about stock/bond mix or try to sell a product. This checkup walks one question at a time through all six pillars of Canadian personal finance, automatically skipping sections that don't apply to you (partner, kids, mortgage, debt, advisor fees, DB pension, or private corporations).
          </Text>
          <BulletList
            items={[
              "0–100 Health Score & Red / Yellow / Green Thermometer (Green means 'You're doing really well — stay the course')",
              "Approximate After-Tax Savings Target & Projected Age-90 Legacy Range — explaining why TFSA, RRSP, Non-Reg, and HoldCo dollars aren't equal",
              "Top 3 Highest-Impact Moves Today + Transparent Lifetime Dollar-Cost Estimates showing the exact formula behind every number",
              "4 Printable 'Go-To' Meeting Question Sheets — one clean page each for your Spouse, Accountant (CPA), Certified Financial Planner (CFP®), and Estate/Corporate Lawyer",
              "1–2 High-Impact Primary Research Papers & Canadian Guides Matched to Your Answers + Verified Canadian Advice-Only Planners & Transparent AUM Providers",
            ]}
          />
          <div style={{ marginTop: 18, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <Button label="Start Checkup →" variant="primary" onClick={startFresh} />
            <a
              href="../"
              style={{ fontSize: 13, color: theme.text.accent, textDecoration: "underline", marginLeft: 6 }}
            >
              Back to Lifetime Purpose
            </a>
          </div>
        </Section>

        <Section
          heading="Test-Drive: Load a Sample Canadian Profile"
          caption="Jump straight into the complete Results & Printable Action Kit with realistic Canadian numbers."
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {SAMPLE_PROFILES.map((p: SampleProfile) => (
              <div
                key={p.id}
                style={{
                  border: "1px solid " + theme.border.default,
                  borderRadius: 0,
                  padding: 14,
                  background: theme.bg.subtle,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: theme.text.primary }}>{p.label}</div>
                  <div style={{ fontSize: 12, color: theme.text.secondary, marginTop: 2 }}>{p.subtitle}</div>
                </div>
                <Button label="Open Results →" variant="quiet" onClick={() => loadSample(p)} />
              </div>
            ))}
          </div>
        </Section>
      </Page>
    );
  }

  // ── ONE-QUESTION-AT-A-TIME QUIZ ───────────────────────────────────────────
  if (screen === "quiz" && currentQ) {
    const pct = Math.round(((safeIndex + 1) / Math.max(1, visibleQuestions.length)) * 100);
    const secName = SECTION_NAMES[currentQ.section] || "";
    const isLast = safeIndex === visibleQuestions.length - 1;
    const impliedRate =
      currentQ.id === "q21" && getNum(answers, "q18") > 0
        ? Math.round((getNum(answers, "q21") / getNum(answers, "q18")) * 100)
        : null;

    return (
      <Page
        title="Lifetime Purpose — Canadian Financial Health Check"
        summary={"Section " + currentQ.section + " of 6 · " + secName}
        width="column"
      >
        <Section>
          {/* Progress Bar */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: theme.text.secondary, marginBottom: 6 }}>
              <span>
                Section {currentQ.section}/6: {secName}
              </span>
              <span>
                {currentQ.code} · Step {safeIndex + 1} of {visibleQuestions.length} ({pct}%)
              </span>
            </div>
            <div style={{ height: 7, borderRadius: 0, background: theme.border.weak, overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: pct + "%",
                  background: theme.fill.accent,
                  borderRadius: 0,
                  transition: "width 0.2s ease",
                }}
              />
            </div>
          </div>

          {/* Question Header */}
          <div style={{ fontSize: 12, fontWeight: 600, color: theme.text.accent, marginBottom: 4 }}>
            {currentQ.code} · {currentQ.title}
          </div>
          <div style={{ fontSize: 19, fontWeight: 600, color: theme.text.primary, lineHeight: 1.35, marginBottom: 16 }}>
            {currentQ.prompt}
          </div>

          {/* Inputs by kind */}
          {currentQ.kind === "single" && currentQ.options && (
            <div>
              {currentQ.options.map((opt: string) => {
                const selected = getStr(answers, currentQ.id) === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    style={optionBtnStyle(selected)}
                    onClick={() => setVal(currentQ.id, opt)}
                  >
                    {selected ? "● " : "○ "}
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {currentQ.kind === "multi" && currentQ.options && (
            <div>
              <div style={{ fontSize: 12, color: theme.text.secondary, marginBottom: 8 }}>Select all that apply:</div>
              {currentQ.options
                .filter((opt: string) => !(currentQ.id === "q51" && opt.startsWith("Secondary (corporate)") && !hasCorp(answers)))
                .map((opt: string) => {
                  const selected = getArr(answers, currentQ.id).includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      style={optionBtnStyle(selected)}
                      onClick={() => toggleMulti(currentQ.id, opt)}
                    >
                      {selected ? "☑ " : "☐ "}
                      {opt}
                    </button>
                  );
                })}
            </div>
          )}

          {currentQ.kind === "dollar" && (
            <div>
              <DollarField
                label="Annual Dollar Amount (CAD)"
                value={getNum(answers, currentQ.id)}
                onChange={(n: number) => setVal(currentQ.id, n)}
                placeholder={currentQ.placeholder}
                theme={theme}
              />
              {currentQ.id === "q10" && (
                <button
                  type="button"
                  style={optionBtnStyle(getBool(answers, "q10_unsure"))}
                  onClick={() => setVal("q10_unsure", !getBool(answers, "q10_unsure"))}
                >
                  {getBool(answers, "q10_unsure") ? "☑ " : "☐ "}Not sure yet (we'll use a neutral placeholder you can adjust)
                </button>
              )}
              {impliedRate !== null && (
                <div style={{ fontSize: 13, color: theme.text.secondary, marginTop: 6 }}>
                  Implied savings rate vs. Q18 personal income: <strong>{impliedRate}%</strong>
                </div>
              )}
            </div>
          )}

          {currentQ.kind === "ages" && (
            <div>
              <DollarField
                label="Your Current Age"
                value={getNum(answers, "q16_age")}
                onChange={(n: number) => setVal("q16_age", n)}
                placeholder="e.g., 48"
                theme={theme}
              />
              {isPartnered(answers) && (
                <DollarField
                  label="Partner's Current Age"
                  value={getNum(answers, "q16_partner_age")}
                  onChange={(n: number) => setVal("q16_partner_age", n)}
                  placeholder="e.g., 46"
                  theme={theme}
                />
              )}
            </div>
          )}

          {currentQ.kind === "debt_total" && (
            <div>
              <DollarField
                label="Combined Non-Mortgage Debt Balance ($)"
                value={getNum(answers, "q24b_amt")}
                onChange={(n: number) => setVal("q24b_amt", n)}
                placeholder="e.g., 25000"
                theme={theme}
              />
              <div style={{ fontSize: 13, fontWeight: 600, color: theme.text.primary, marginBottom: 6 }}>Typical Interest Rate Tier</div>
              {["Low (<5%)", "Moderate (5%–8%)", "High (8%–15%)", "Very High (15%+ / Credit Cards)"].map((tier: string) => {
                const selected = getStr(answers, "q24b_rate") === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    style={optionBtnStyle(selected)}
                    onClick={() => setVal("q24b_rate", tier)}
                  >
                    {selected ? "● " : "○ "}
                    {tier}
                  </button>
                );
              })}
            </div>
          )}

          {(currentQ.kind === "accounts_personal" || currentQ.kind === "accounts_partner") && (
            <div>
              {(() => {
                const prefix = currentQ.kind === "accounts_personal" ? "q35a" : "q35b";
                const nrVal = getNum(answers, prefix + "_nonreg");
                return (
                  <Fragment>
                    <DollarField
                      label="TFSA Balance ($)"
                      value={getNum(answers, prefix + "_tfsa")}
                      onChange={(n: number) => setVal(prefix + "_tfsa", n)}
                      placeholder="e.g., 120000"
                      theme={theme}
                    />
                    <DollarField
                      label="RRSP / RRIF / LIRA Balance ($)"
                      value={getNum(answers, prefix + "_rrsp")}
                      onChange={(n: number) => setVal(prefix + "_rrsp", n)}
                      placeholder="e.g., 250000"
                      theme={theme}
                    />
                    <DollarField
                      label="Personal Non-Registered Balance ($)"
                      value={nrVal}
                      onChange={(n: number) => setVal(prefix + "_nonreg", n)}
                      placeholder="e.g., 80000"
                      theme={theme}
                    />
                    {nrVal > 0 && (
                      <DollarField
                        label="Non-Registered Book Value / Adjusted Cost Base (ACB) ($)"
                        hint="What you originally paid plus reinvested distributions. If unsure, enter approximate total contributions."
                        value={getNum(answers, prefix + "_nonreg_acb")}
                        onChange={(n: number) => setVal(prefix + "_nonreg_acb", n)}
                        placeholder="e.g., 60000"
                        theme={theme}
                      />
                    )}
                  </Fragment>
                );
              })()}
            </div>
          )}

          {currentQ.kind === "db_pension" && (
            <div>
              <DollarField
                label="Estimated Annual DB Pension Payout ($/yr before tax)"
                value={getNum(answers, "q38b_amt")}
                onChange={(n: number) => setVal("q38b_amt", n)}
                placeholder="e.g., 35000"
                theme={theme}
              />
              <DollarField
                label="Expected Pension Start Age"
                value={getNum(answers, "q38b_age")}
                onChange={(n: number) => setVal("q38b_age", n)}
                placeholder="e.g., 60"
                theme={theme}
              />
              <div style={{ fontSize: 13, fontWeight: 600, color: theme.text.primary, marginBottom: 6 }}>Inflation Indexing</div>
              {["Full CPI indexing", "Partial / conditional indexing", "No indexing (flat dollar)", "Not sure"].map((ix: string) => {
                const selected = getStr(answers, "q38b_index") === ix;
                return (
                  <button key={ix} type="button" style={optionBtnStyle(selected)} onClick={() => setVal("q38b_index", ix)}>
                    {selected ? "● " : "○ "}
                    {ix}
                  </button>
                );
              })}
            </div>
          )}

          {currentQ.kind === "corp_flows" && (
            <div>
              <DollarField label="Typical Retained Corporate Surplus ($/yr)" value={getNum(answers, "q40_surplus")} onChange={(n: number) => setVal("q40_surplus", n)} theme={theme} />
              <DollarField label="Your Annual Personal Dividends from Corp ($/yr)" value={getNum(answers, "q40_div_you")} onChange={(n: number) => setVal("q40_div_you", n)} theme={theme} />
              {isPartnered(answers) && (
                <DollarField label="Spouse's Annual Personal Dividends from Corp ($/yr)" value={getNum(answers, "q40_div_spouse")} onChange={(n: number) => setVal("q40_div_spouse", n)} theme={theme} />
              )}
              <DollarField label="Your Annual T4 Salary / Bonus from Corp ($/yr)" value={getNum(answers, "q40_sal_you")} onChange={(n: number) => setVal("q40_sal_you", n)} theme={theme} />
              {isPartnered(answers) && (
                <DollarField label="Spouse's Annual T4 Salary / Bonus from Corp ($/yr)" value={getNum(answers, "q40_sal_spouse")} onChange={(n: number) => setVal("q40_sal_spouse", n)} theme={theme} />
              )}
            </div>
          )}

          {currentQ.kind === "corp_investments" && (
            <div>
              <DollarField label="OpCo Investments — Current Value ($)" value={getNum(answers, "q41_opco_val")} onChange={(n: number) => setVal("q41_opco_val", n)} theme={theme} />
              {getNum(answers, "q41_opco_val") > 0 && (
                <DollarField
                  label="OpCo Investments — Book Value / ACB ($)"
                  hint="Or approximate total contributions if ACB is unknown."
                  value={getNum(answers, "q41_opco_acb")}
                  onChange={(n: number) => setVal("q41_opco_acb", n)}
                  theme={theme}
                />
              )}
              <DollarField label="HoldCo Investments — Current Value ($)" value={getNum(answers, "q41_holdco_val")} onChange={(n: number) => setVal("q41_holdco_val", n)} theme={theme} />
              {getNum(answers, "q41_holdco_val") > 0 && (
                <DollarField
                  label="HoldCo Investments — Book Value / ACB ($)"
                  hint="Or approximate total contributions if ACB is unknown."
                  value={getNum(answers, "q41_holdco_acb")}
                  onChange={(n: number) => setVal("q41_holdco_acb", n)}
                  theme={theme}
                />
              )}
              <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid " + theme.border.default }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: theme.text.primary, marginBottom: 4 }}>
                  Do you own a franchise, or does your business hold balances with a franchisor or major vendor?
                </div>
                <div style={{ fontSize: 12, color: theme.text.secondary, marginBottom: 8 }}>
                  Optional. If yes, your Accountant (CPA) sheet adds a check on retained earnings, store equity, holdbacks, unpaid rebates or credits, and any over-performance not yet on your balance sheet.
                </div>
                {FRANCHISE_OPTIONS.map((opt: string) => {
                  const selected = getStr(answers, "q41_franchise") === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      style={optionBtnStyle(selected)}
                      onClick={() => setVal("q41_franchise", opt)}
                    >
                      {selected ? "● " : "○ "}
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {currentQ.kind === "text" && (
            <textarea
              rows={4}
              value={getStr(answers, currentQ.id)}
              placeholder={currentQ.placeholder}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setVal(currentQ.id, e.target.value)}
              style={{
                width: "100%",
                padding: 12,
                borderRadius: 0,
                border: "1px solid " + theme.border.strong,
                background: theme.bg.base,
                color: theme.text.primary,
                fontSize: 14,
                boxSizing: "border-box",
              }}
            />
          )}

          {/* Navigation */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: 8 }}>
              <Button
                label="← Back"
                variant="quiet"
                onClick={() => {
                  if (safeIndex === 0) setScreen("intro");
                  else setQIndex(safeIndex - 1);
                }}
              />
              <Button label="Preview Results" variant="quiet" onClick={() => setScreen("results")} />
            </div>
            <Button
              label={isLast ? "Skip & See My Results →" : "Next →"}
              variant="primary"
              onClick={() => {
                if (!activeProfileLabel) {
                  trackCheckupQuestionStep(currentQ.id, safeIndex + 1);
                }
                if (isLast) {
                  setOwnCheckupCompleted(true);
                  if (!activeProfileLabel) {
                    trackCheckupComplete();
                  }
                  setScreen("results");
                }
                else setQIndex(safeIndex + 1);
              }}
            />
          </div>

          {/* What the data shows */}
          <div style={{ marginTop: 22 }}>
            <Callout lead="What the data shows" tone="info">
              <div style={{ fontSize: 13, lineHeight: 1.5 }}>{currentQ.dataNote}</div>
              <div style={{ fontSize: 11, color: theme.text.secondary, marginTop: 6 }}>
                <strong>Primary source:</strong> {currentQ.source}
              </div>
              {currentQ.chart && <MiniChart kind={currentQ.chart} theme={theme} />}
            </Callout>
          </div>
        </Section>
      </Page>
    );
  }

  type ResultTab = "overview" | "sheets" | "resources";
  const RESULT_TABS: { value: ResultTab; label: string; sub: string }[] = [
    { value: "overview", label: "1. Overview & Action Plan", sub: "Score, after-tax targets & Top 3 moves" },
    { value: "sheets", label: "2. 4 Printable One-Pagers", sub: "Spouse · CPA · CFP® · Lawyer" },
    { value: "resources", label: "3. Reading, AI Prompts & CFPs", sub: "Top 1–2 reads, prompts & Canadian CFPs" },
  ];
  function goToResultTab(t: ResultTab) {
    setResultTab(t);
    try {
      if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      // scrolling is optional
    }
  }
  function openSheet(id: "spouse" | "cpa" | "planner" | "lawyer") {
    setSheetTab(id);
    setPrintAllSheets(false);
    goToResultTab("sheets");
  }
  const navBtnStyle = (primary: boolean): CSSProperties => ({
    flex: "1 1 240px",
    minHeight: 52,
    padding: "12px 16px",
    borderRadius: 0,
    border: primary ? "2px solid " + theme.fill.primary : "2px solid " + theme.border.strong,
    background: primary ? theme.fill.primary : theme.bg.base,
    color: primary ? theme.text.onPrimary : theme.text.primary,
    fontSize: 15,
    fontWeight: 700,
    textAlign: "left",
    cursor: "pointer",
    boxSizing: "border-box",
  });
  const renderTabNavFooter = (tab: ResultTab): ReactNode => (
    <Section>
      <div
        className="nav-footer print-hide"
        style={{
          marginTop: 6,
          padding: 14,
          borderRadius: 0,
          border: "1px solid " + theme.border.default,
          background: theme.bg.subtle,
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 700, color: theme.text.primary, marginBottom: 8 }}>
          {tab === "overview"
            ? "Section 1 of 3 — keep going to your printable one-pagers:"
            : tab === "sheets"
              ? "Section 2 of 3 — next up, your tailored reading and CFP® directory:"
              : "Section 3 of 3 — you can jump back to either earlier section:"}
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {tab === "overview" && (
            <>
              <button type="button" style={navBtnStyle(true)} onClick={() => goToResultTab("sheets")}>
                Next: View Your 4 Printable One-Pagers (Spouse, CPA, CFP®, Lawyer) →
              </button>
              <button type="button" style={navBtnStyle(false)} onClick={() => goToResultTab("resources")}>
                Skip to: Reading, AI Prompts & CFPs →
              </button>
            </>
          )}
          {tab === "sheets" && (
            <>
              <button type="button" style={navBtnStyle(false)} onClick={() => goToResultTab("overview")}>
                ← Back: Overview & Action Plan
              </button>
              <button type="button" style={navBtnStyle(true)} onClick={() => goToResultTab("resources")}>
                Next: Tailored Reading, AI Prompts & Canadian CFPs →
              </button>
            </>
          )}
          {tab === "resources" && (
            <>
              <button type="button" style={navBtnStyle(false)} onClick={() => goToResultTab("overview")}>
                ← Back: Overview & Action Plan
              </button>
              <button type="button" style={navBtnStyle(false)} onClick={() => goToResultTab("sheets")}>
                ← Back: 4 Printable One-Pagers
              </button>
            </>
          )}
        </div>
      </div>
    </Section>
  );

  const submissionUnlocked = ownCheckupCompleted && !activeProfileLabel;
  const lockedSummaryText = (() => {
    const lines: string[] = [report.summaryText, "", "YOUR CHECKUP ANSWERS (LOCKED — READ-ONLY):"];
    for (const q of QUESTIONS) {
      if (q.showWhen && !q.showWhen(answers)) continue;
      let val = "";
      if (q.kind === "ages") {
        val = getNum(answers, "q16_age") ? String(getNum(answers, "q16_age")) : "";
        if (isPartnered(answers) && getNum(answers, "q16_partner_age")) val += " (partner " + getNum(answers, "q16_partner_age") + ")";
      } else if (q.kind === "accounts_personal" || q.kind === "accounts_partner") {
        const px = q.kind === "accounts_personal" ? "q35a" : "q35b";
        val = "TFSA " + fmtMoney(getNum(answers, px + "_tfsa")) + " · RRSP/RRIF " + fmtMoney(getNum(answers, px + "_rrsp")) + " · Non-Reg " + fmtMoney(getNum(answers, px + "_nonreg"));
      } else if (q.kind === "debt_total") {
        val = fmtMoney(getNum(answers, "q24b_amt")) + (getStr(answers, "q24b_rate") ? " · " + getStr(answers, "q24b_rate") : "");
      } else if (q.kind === "db_pension") {
        val = fmtMoney(getNum(answers, "q38b_amt")) + "/yr" + (getNum(answers, "q38b_age") ? " from age " + getNum(answers, "q38b_age") : "");
      } else if (q.kind === "dollar") {
        val = fmtMoney(getNum(answers, q.id));
      } else {
        const v = answers[q.id];
        if (Array.isArray(v)) val = (v as string[]).join("; ");
        else if (typeof v === "string") val = v;
        else if (typeof v === "number") val = String(v);
      }
      if (q.kind === "corp_flows" || q.kind === "corp_investments") {
        const keys = Object.keys(answers).filter((k: string) => k.startsWith(q.id.split("_")[0]) && k !== q.id);
        const parts = keys.map((k: string) => {
          const v = answers[k];
          return k + ": " + (Array.isArray(v) ? (v as string[]).join("; ") : String(v ?? ""));
        });
        if (parts.length > 0) val = parts.join(" · ");
      }
      lines.push(q.code + " · " + q.title + ": " + (val || "—"));
    }
    if (report.riskCapacity.answered) {
      lines.push("", "Risk capacity: " + report.riskCapacity.pillars + " of 5 pillars in place" + (report.riskCapacity.mismatch ? " — low capacity alongside high equity exposure or high tolerance" : ""));
    }
    lines.push("", SUMMARY_DISCLAIMER);
    return lines.join("\n");
  })();

  function isValidEmail(v: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  }
  async function sendLockedSubmission() {
    if (!submissionUnlocked || submitting || lockedSent) return;
    if (!isValidEmail(submitEmail)) {
      setSubmitError("Please enter a valid email address so you can be CC'd on your copy.");
      return;
    }
    setSubmitError("");
    if (!SUBMIT_ENDPOINT) {
      setSubmitStatus(
        "Submission is not configured yet, so nothing was sent. Copy the read-only summary if you want to keep it. Once the site's submission endpoint is connected, this button will send your locked checkup to " +
          CONTACT_EMAIL +
          " with a CC to you."
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(SUBMIT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorEmail: submitEmail.trim(),
          questionsForRichard: questionsForRichard.trim(),
          lockedSummary: lockedSummaryText,
          score: report.score,
        }),
      });
      if (!res.ok) {
        throw new Error("submit failed");
      }
      setLockedSent(true);
      setSubmitStatus("");
      trackLockedSummarySent();
    } catch {
      setSubmitError("The checkup could not be submitted just now. Nothing was sent. Please try again later, or copy the read-only summary.");
    } finally {
      setSubmitting(false);
    }
  }
  function copyLockedSummary() {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lockedSummaryText);
      }
    } catch {
      // clipboard may be unavailable in restricted environments
    }
    setCopiedLocked(true);
    setTimeout(() => setCopiedLocked(false), 3000);
  }

  // ── RESULTS & PRINTABLE ACTION KIT ────────────────────────────────────────
  const at = report.afterTax;
  const activeSheet = report.sheets.find((s: MeetingSheet) => s.id === sheetTab) || report.sheets[0];

  const renderMeetingSheet = (s: MeetingSheet): ReactNode => (
    <div
      key={s.id}
      className="sheet"
      style={{
        border: "1px solid " + theme.border.default,
        borderRadius: 0,
        padding: 18,
        marginBottom: 18,
        background: theme.bg.base,
        pageBreakAfter: "always",
      }}
    >
      <div style={{ fontSize: 18, fontWeight: 700, color: theme.text.primary }}>{s.title}</div>
      <div style={{ fontSize: 13, color: theme.text.secondary, marginTop: 4 }}>{s.roleNote}</div>
      {s.id === "planner" && (
        <div style={{ marginTop: 10 }}>
          <Callout lead="Why look for a CFP®?" tone="info">
            At many banks and investment firms, "financial advisor" is a product-sales title. A CFP® (Certified Financial Planner — or Pl. Fin. in Quebec) is held to a comprehensive, client-first planning standard that covers your whole picture: lifetime tax optimization, drawdown order, CPP/OAS, estate and trusts, insurance, and cash flow. Still ask how any CFP® is paid: an advice-only flat or hourly fee, a transparent % of assets (AUM), or product commissions.
          </Callout>
        </div>
      )}
      <div
        style={{
          marginTop: 10,
          marginBottom: 14,
          padding: "8px 12px",
          borderRadius: 0,
          background: theme.bg.subtle,
          fontSize: 12,
          color: theme.text.primary,
        }}
      >
        <strong>Your Numbers & Context:</strong> {s.goalSummary}
      </div>

      {s.tailored.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: theme.text.accent, marginBottom: 6 }}>
            Tailored Questions From Your Answers
          </div>
          <NumberedList items={s.tailored} />
        </div>
      )}

      {s.extra && s.extra.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: theme.text.accent, marginBottom: 6 }}>
            {s.extraHeading || "Additional Checks"}
          </div>
          {s.id === "planner" ? <NumberedList items={s.extra} /> : <BulletList items={s.extra} />}
        </div>
      )}

      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: theme.text.primary, marginBottom: 6 }}>
          Essential Standard Questions for Every Canadian Household
        </div>
        <BulletList items={s.standard} />
      </div>
      {s.footerTip && (
        <div
          style={{
            marginTop: 14,
            padding: "8px 12px",
            borderRadius: 0,
            background: theme.bg.subtle,
            fontSize: 12,
            color: theme.text.primary,
          }}
        >
          <strong>Tip:</strong> {s.footerTip}{" "}
          {s.footerTipUrl && (
            <a href={s.footerTipUrl} target="_blank" rel="noreferrer" style={{ color: theme.text.accent, textDecoration: "underline" }}>
              {s.footerTipLinkLabel || "Open →"}
            </a>
          )}
        </div>
      )}
      <p className="sheet-disclaimer">{PRINT_DISCLAIMER}</p>
    </div>
  );

  return (
    <Page
      title="Your Canadian Financial Action Kit"
      summary={
        activeProfileLabel
          ? "Sample Profile: " + activeProfileLabel + " · Score " + report.score + "/100"
          : "Personalized results, after-tax targets, lifetime dollar-cost math, and 4 printable professional question sheets."
      }
      width="wide"
      printView={"results-" + resultTab}
    >
      {/* Top Action Bar */}
      <Section>
        <div className="print-hide" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
          <div style={{ width: "100%" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: theme.text.primary, marginBottom: 6 }}>
              Your results have 3 sections — tap to switch:
            </div>
            <div
              role="tablist"
              aria-label="Results sections"
              style={{ display: "flex", flexWrap: "wrap", gap: 8, width: "100%" }}
            >
              {RESULT_TABS.map((t: { value: "overview" | "sheets" | "resources"; label: string; sub: string }) => {
                const selected = resultTab === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => goToResultTab(t.value)}
                    style={{
                      flex: "1 1 200px",
                      minHeight: 56,
                      textAlign: "left",
                      padding: "10px 14px",
                      borderRadius: 0,
                      border: selected ? "2px solid " + theme.fill.accent : "2px solid " + theme.border.strong,
                      background: selected ? theme.fill.accentSubtle : theme.bg.base,
                      color: theme.text.primary,
                      cursor: "pointer",
                      boxSizing: "border-box",
                    }}
                  >
                    <div style={{ fontSize: 15, fontWeight: 700 }}>
                      {selected ? "● " : "○ "}
                      {t.label}
                    </div>
                    <div style={{ fontSize: 12, color: theme.text.secondary, marginTop: 2 }}>{t.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button label="Print / Save PDF Kit" variant="primary" onClick={triggerPrint} />
            <Button label="Edit Answers" variant="quiet" onClick={() => setScreen("quiz")} />
            <Button label="Switch Profile / Home" variant="quiet" onClick={() => setScreen("intro")} />
          </div>
        </div>
      </Section>

      {/* TAB 1: OVERVIEW, THERMOMETER, AFTER-TAX TARGETS & LIFETIME COSTS */}
      {resultTab === "overview" && (
        <Fragment>
          <Section heading="Your Financial Health Score">
            <ScoreThermometer
              score={report.score}
              band={report.band}
              headline={report.bandHeadline}
              theme={theme}
            />
            <Text>{report.bandDetail}</Text>
            <Metrics
              metrics={[
                {
                  value: fmtMoney(at.totalAfterTax),
                  label: "Est. After-Tax Investable Wealth",
                  detail: "From " + fmtMoney(at.totalGross) + " gross across accounts",
                },
                {
                  value: fmtMoney(at.targetAfterTaxLow) + " – " + fmtMoney(at.targetAfterTaxHigh),
                  label: "Approx. After-Tax Target",
                  detail: "3.5% to 3.0% net draw on " + fmtMoney(at.netGapFromPortfolio) + "/yr gap",
                },
                {
                  value: "~" + report.estAllInFeePct.toFixed(2) + "%",
                  label: "Est. All-In Annual Fee",
                  tone: report.estAllInFeePct >= 1.5 ? "danger" : report.estAllInFeePct >= 0.9 ? "warning" : "success",
                  detail: "Advisor + underlying fund MER",
                },
                {
                  value: fmtMoney(at.legacyLowAge90) + " – " + fmtMoney(at.legacyHighAge90),
                  label: "Projected Age-90 Legacy Range",
                  detail: "2.5% to 4.5% real net return",
                },
              ]}
            />
          </Section>

          {report.riskCapacity.mismatch && (
            <Section heading="Risk Capacity vs. Risk Tolerance">
              <Callout lead={"Low risk capacity (" + report.riskCapacity.pillars + " of 5 pillars in place) alongside " + (getStr(answers, "q32b") === "Stay the course (or buy more)" ? "high risk tolerance" : "a stock-heavy mix")} tone="warning">
                Risk tolerance is what your nerves can handle (Q32b); risk capacity is what your finances can absorb (Q32c) — your cash buffer, income stability, timeline, planned withdrawals, and insurance.
                {" "}
                {(report.allActions.find((x: ActionItem) => x.id === "risk_capacity") || { why: "" }).why}
                {" "}
                Your stock/bond mix should respect whichever is lower. See the CFP® question sheet for how to ask an advisor about this.
              </Callout>
            </Section>
          )}

          <Section heading="Top 3 Highest-Impact Moves Today">
            {report.top3.length === 0 ? (
              <Callout lead="No urgent leaks flagged" tone="success">
                Your core fee, tax-wrapper, protection, and estate fundamentals look strong. Review your 4 professional question sheets periodically and stay the course.
              </Callout>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {report.top3.map((item: ActionItem, idx: number) => (
                  <div
                    key={item.id}
                    style={{
                      border: "1px solid " + theme.border.default,
                      borderRadius: 0,
                      padding: 16,
                      background: theme.bg.base,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: theme.text.secondary }}>{"#" + (idx + 1)}</div>
                      <Status tone={idx === 0 ? "danger" : "warning"}>
                        {idx === 0 ? "Highest Impact" : "High Impact"}
                      </Status>
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: theme.text.primary, marginTop: 4 }}>{item.title}</div>
                    <div style={{ fontSize: 14, lineHeight: 1.5, color: theme.text.primary, marginTop: 6 }}>{item.why}</div>
                    <div style={{ fontSize: 14, lineHeight: 1.5, color: theme.text.secondary, marginTop: 6 }}>
                      <strong>Next step:</strong> {item.nextStep}
                    </div>
                    {item.sheet ? (
                      <div style={{ marginTop: 10 }}>
                        <Button
                          label={item.linkLabel || "Open the matching question sheet →"}
                          variant="quiet"
                          onClick={() => openSheet(item.sheet || "planner")}
                        />
                      </div>
                    ) : item.linkUrl ? (
                      <div style={{ marginTop: 10 }}>
                        <a
                          href={item.linkUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            display: "inline-block",
                            padding: "8px 12px",
                            borderRadius: 0,
                            border: "1px solid " + theme.border.strong,
                            color: theme.text.accent,
                            fontWeight: 600,
                            fontSize: 14,
                            textDecoration: "none",
                          }}
                        >
                          {item.linkLabel || "Learn more →"}
                        </a>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </Section>

          <Section
            heading="Why After-Tax Savings Matter — Your Account Breakdown"
            caption="A dollar inside a TFSA is 100% yours to spend, while RRSP, Non-Registered, and Corporate dollars carry embedded future tax."
          >
            <Text>
              Comparing your headline gross balance against a spending goal can mislead you by 20%–35%. Below is how your current accounts convert into approximate spendable after-tax dollars, alongside your estimated after-tax CPP/OAS ({fmtMoney(at.estCppOasAnnual)}/yr)
              {at.dbPensionAnnual > 0 ? " and DB pension (" + fmtMoney(at.dbPensionAnnual) + "/yr)" : ""} relative to your {fmtMoney(at.annualSpendingTarget)}/yr after-tax target.
            </Text>
            <Table
              columns={["Account Wrapper", "Gross Balance", "Est. After-Tax Factor", "Est. Spendable Value"]}
              align={["start", "end", "end", "end"]}
              rows={[
                ["TFSA (Tax-Free)", fmtMoney(at.tfsaGross), "100%", fmtMoney(at.tfsaAfterTax)],
                ["RRSP / RRIF / LIRA (Deferred Tax)", fmtMoney(at.rrspGross), "~72% (~28% blended tax)", fmtMoney(at.rrspAfterTax)],
                [
                  "Personal Non-Registered",
                  fmtMoney(at.nonRegGross),
                  "ACB tax-free + ~22% on gain",
                  fmtMoney(at.nonRegAfterTax),
                ],
                ...(at.corpGross > 0
                  ? [["OpCo & HoldCo Investments", fmtMoney(at.corpGross), "~65% (corp + dividend tax)", fmtMoney(at.corpAfterTax)]]
                  : []),
                [
                  { text: "Total Investable Portfolio", tone: "success" },
                  fmtMoney(at.totalGross),
                  at.totalGross > 0 ? Math.round((at.totalAfterTax / at.totalGross) * 100) + "% net" : "—",
                  fmtMoney(at.totalAfterTax),
                ],
              ]}
            />
            <Callout lead="How we calculated your after-tax target & age-90 legacy range" tone="info">
              <div style={{ fontSize: 13, lineHeight: 1.55 }}>
                1. <strong>Portfolio Gap:</strong> Your after-tax spending target ({fmtMoney(at.annualSpendingTarget)}/yr) minus estimated after-tax CPP/OAS ({fmtMoney(at.estCppOasAnnual)}/yr)
                {at.dbPensionAnnual > 0 ? " and DB pension (" + fmtMoney(at.dbPensionAnnual) + "/yr)" : ""} = <strong>{fmtMoney(at.netGapFromPortfolio)}/yr</strong> needed from investments.
                <br />
                2. <strong>Target Range:</strong> Dividing {fmtMoney(at.netGapFromPortfolio)}/yr by 3.5% (flexible withdrawal) and 3.0% (conservative cushion) gives <strong>{fmtMoney(at.targetAfterTaxLow)} – {fmtMoney(at.targetAfterTaxHigh)}</strong> in after-tax investable wealth.
                <br />
                3. <strong>Projected Wealth at Exit ({at.yearsToExit} yrs):</strong> Growing your current {fmtMoney(at.totalAfterTax)} after-tax portfolio plus after-tax annual savings at an estimated real net return (4.2% base minus excess fees) reaches ~<strong>{fmtMoney(at.projectedAfterTaxAtExit)}</strong>.
                <br />
                4. <strong>Age-90 Legacy Range:</strong> Simulating annual retirement draws from exit to age 90 at 2.5% (cautious) vs. 4.5% (strong) real net return produces <strong>{fmtMoney(at.legacyLowAge90)} – {fmtMoney(at.legacyHighAge90)}</strong> in today's dollars.
              </div>
            </Callout>
          </Section>

          {report.showLongevityNote && (
            <Section
              heading="How Long Might You Actually Live? (Conditional Life Expectancy)"
              caption="Why a 'breakeven around 82' understates the value of delaying CPP."
            >
              <Text>
                Many people anchor on life expectancy <em>at birth</em> (about 82 for Canadians) and underestimate how long they are likely to live once they have already reached 60 or 65. Each year you survive, your expected remaining life grows, because the earlier deaths are already behind you. FP Canada's survival table for someone <strong>already age 65</strong>:
              </Text>
              <Table
                columns={["Age 65 today", "50% chance of reaching", "25% chance of reaching", "10% chance of reaching"]}
                align={["start", "end", "end", "end"]}
                rows={[
                  ["Man", "89", "94", "98"],
                  ["Woman", "91", "96", "100"],
                  ["Male/female couple (at least one)", "94", "98", "101"],
                ]}
              />
              <Text>
                The CIA/SOA study on CPP timing adds that only about one-fifth of female and one-quarter of male CPP recipients die before 80. So delaying CPP to 70 is best seen as longevity insurance: a guaranteed, inflation-indexed cheque that keeps paying through a long life. Real exceptions still apply, such as genuinely poor health, no savings to bridge the gap, GIS eligibility, or OAS clawback.
              </Text>
              <Text>
                Source: FP Canada &amp; Institute of Financial Planning, 2026 Projection Assumption Guidelines (Probability of Survival table, Canadian Institute of Actuaries CPM2014 mortality table) · Canadian Institute of Actuaries / Society of Actuaries (2020) · MacDonald (2020, National Institute on Ageing — Get the Most from the Canada &amp; Quebec Pension Plans by Delaying Benefits).
              </Text>
            </Section>
          )}

          <Section
            heading="What Could Cost You Most Over Your Lifetime"
            caption="Every estimate below shows the exact formula and assumptions so you can verify it yourself."
          >
            {report.costEstimates.length === 0 ? (
              <Callout lead="Low structural drag" tone="success">
                You have avoided the largest lifetime wealth leaks (high fund fees, early CPP, unpurified corporate assets, and unused tax shelters).
              </Callout>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {report.costEstimates.map((c: CostEstimate) => (
                  <div
                    key={c.title}
                    style={{
                      border: "1px solid " + theme.border.default,
                      borderRadius: 0,
                      padding: 14,
                      background: theme.bg.subtle,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: theme.text.primary }}>{c.title}</div>
                      <Status tone="danger">~{fmtMoney(c.lifetimeCost)} lifetime impact</Status>
                    </div>
                    <div style={{ fontSize: 13, color: theme.text.primary, marginTop: 6 }}>{c.summary}</div>
                    <div
                      style={{
                        fontSize: 12,
                        color: theme.text.secondary,
                        marginTop: 8,
                        paddingTop: 8,
                        borderTop: "1px dashed " + theme.border.default,
                      }}
                    >
                      <strong>How we calculated this number:</strong> {c.formula}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Section>
          {renderTabNavFooter("overview")}
          <p className="print-summary-disclaimer">{PRINT_DISCLAIMER}</p>
        </Fragment>
      )}

      {/* TAB 2: 4 PRINTABLE GO-TO QUESTION SHEETS */}
      {resultTab === "sheets" && (
        <Section
          heading="Your 4 Printable 'Go-To' Professional Question Sheets"
          caption="Walk into each conversation prepared — one clean page per professional when printed."
        >
          <Text>
            Good professionals welcome specific questions. Use the sub-tabs below to review each sheet on screen, or toggle "Show All 4 Pages Together" before clicking Print / Save PDF Kit so all four pages print cleanly in one packet.
          </Text>
          <div className="print-hide" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
            {!printAllSheets && (
              <Segmented
                value={sheetTab}
                onChange={(v: "spouse" | "cpa" | "planner" | "lawyer") => setSheetTab(v)}
                options={[
                  { value: "spouse", label: "Spouse / Partner" },
                  { value: "cpa", label: "Accountant (CPA)" },
                  { value: "planner", label: "CFP®" },
                  { value: "lawyer", label: "Estate / Corp Lawyer" },
                ]}
              />
            )}
            <Button
              label={printAllSheets ? "Switch to Single-Sheet Tabs" : "Show All 4 Pages Together (Print-Ready)"}
              variant="quiet"
              onClick={() => setPrintAllSheets(!printAllSheets)}
            />
          </div>

          <div className="print-sheets">
            {printAllSheets ? report.sheets.map((s: MeetingSheet) => renderMeetingSheet(s)) : renderMeetingSheet(activeSheet)}
          </div>
          <div className="print-only">
            {report.sheets.map((s: MeetingSheet) => renderMeetingSheet(s))}
          </div>
          <p className="print-summary-disclaimer">{PRINT_DISCLAIMER}</p>
        </Section>
      )}
      {resultTab === "sheets" && renderTabNavFooter("sheets")}

      {/* TAB 3: TAILORED READING, LISTENING & CANADIAN ADVISOR DIRECTORY */}
      {resultTab === "resources" && (
        <Fragment>
          <Section
            heading="Your Top 1–2 Recommended Reads"
            caption="Only the one or two most impactful primary papers or Canadian sources for your biggest blind spots — start here and take it from there."
          >
            <LinkCards
              links={report.resources.map((r: ResourceItem) => ({
                title: r.title,
                site: r.href.replace("https://", "").replace(/\/$/, ""),
                href: r.href,
                mark: r.kind,
              }))}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
              {report.resources.map((r: ResourceItem) => (
                <div key={r.href + r.tag} style={{ fontSize: 14, lineHeight: 1.5, color: theme.text.primary }}>
                  <strong>Why this matters for you:</strong> {r.why}
                </div>
              ))}
            </div>
          </Section>

          {report.calculators.length > 0 && (
            <Section
              heading="Your Top 1–2 Free Calculators"
              caption="Only the one or two free calculators that best fit your answers — not a long list."
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {report.calculators.map((c: CalculatorItem) => (
                  <div
                    key={c.id}
                    style={{
                      border: "1px solid " + theme.border.default,
                      borderRadius: 0,
                      padding: 14,
                      background: theme.bg.subtle,
                    }}
                  >
                    <a href={c.href} target="_blank" rel="noreferrer" style={{ fontWeight: 700, fontSize: 15, color: theme.text.accent, textDecoration: "underline" }}>
                      {c.title} →
                    </a>
                    <div style={{ fontSize: 12, color: theme.text.secondary, marginTop: 2 }}>{c.site}</div>
                    <div style={{ fontSize: 14, lineHeight: 1.5, color: theme.text.primary, marginTop: 6 }}>
                      <strong>Why this fits you:</strong> {c.why}
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          <Section
            heading="Go Deeper: Tailored AI Research Prompts"
            caption="Copy a prompt into Grok, ChatGPT, or Claude to explore your own rabbit holes."
          >
            <Text>
              These prompts are pre-filled with your situation and the blind spots your answers pointed to. AI answers can be wrong or out of date, so verify any tax or legal specifics with a Canadian CPA or lawyer before acting.
            </Text>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 10 }}>
              {report.aiPrompts.map((p: AiPrompt) => (
                <div
                  key={p.id}
                  style={{
                    border: "1px solid " + theme.border.default,
                    borderRadius: 0,
                    padding: 14,
                    background: theme.bg.subtle,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15, color: theme.text.primary }}>{p.title}</div>
                      <div style={{ fontSize: 12, color: theme.text.secondary, marginTop: 2 }}>{p.why}</div>
                    </div>
                    <Button
                      label={copiedPromptId === p.id ? "Copied!" : "Copy Prompt"}
                      variant={copiedPromptId === p.id ? "primary" : "quiet"}
                      onClick={() => copyPrompt(p.id, p.prompt)}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      lineHeight: 1.5,
                      color: theme.text.primary,
                      marginTop: 10,
                      padding: 10,
                      borderRadius: 0,
                      background: theme.bg.base,
                      border: "1px solid " + theme.border.default,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {p.prompt}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section
            heading="Canadian Certified Financial Planners (CFP®): Advice-Only (Fee-for-Service)"
            caption="No product commissions and no AUM percentage — you pay a transparent flat or hourly fee for lifetime tax, withdrawal, and retirement planning."
          >
            <Callout lead="Why look for a CFP®?" tone="info">
              At many banks and investment firms, "financial advisor" is a product-sales title. A CFP® (Certified Financial Planner — or Pl. Fin. in Quebec) is held to a comprehensive, client-first planning standard that covers your whole picture: lifetime tax optimization, drawdown order, CPP/OAS, estate and trusts, insurance, and cash flow. Still ask how any CFP® is paid: an advice-only flat or hourly fee, a transparent % of assets (AUM), or product commissions.
            </Callout>
            <LinkCards links={ADVICE_ONLY_PLANNERS} />
          </Section>

          <Section
            heading="Transparent Canadian Asset-Under-Management (AUM) & Low-Cost Providers"
            caption="If you prefer delegating portfolio management alongside comprehensive planning — featuring PWL Capital."
          >
            <LinkCards links={AUM_PROVIDERS} />
          </Section>
          {renderTabNavFooter("resources")}
        {/* LOCKED SUBMISSION TO RICHARD */}
        <Divider />
        <Section
          heading="Send Your Locked Checkup to Richard"
          caption="Final step — your answers are sent exactly as you completed them and can't be edited on the way."
        >
          {!submissionUnlocked ? (
            <Callout lead="Locked submission not available yet" tone="info">
              Complete your own checkup (not a sample profile) to unlock a locked submission for Richard.
              <div style={{ marginTop: 10 }}>
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  style={{
                    padding: "10px 16px",
                    borderRadius: 0,
                    border: "1px solid " + theme.border.default,
                    background: theme.bg.subtle,
                    color: theme.text.secondary,
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: "not-allowed",
                    opacity: 0.7,
                  }}
                >
                  Send Locked Checkup & Questions to Richard
                </button>
              </div>
              {activeProfileLabel && (
                <div style={{ marginTop: 10 }}>
                  <Button label="Start My Own Checkup →" variant="primary" onClick={startFresh} />
                </div>
              )}
            </Callout>
          ) : lockedSent ? (
            <Callout lead="Sent to richard@lifetimepurpose.ca with a copy to your email" tone="success">
              Your completed checkup was sent to Richard at <strong>{CONTACT_EMAIL}</strong>, with a copy to{" "}
              <strong>{submitEmail.trim()}</strong>. Because it is generated from your locked answers, the survey responses can't be edited in transit.
              {questionsForRichard.trim() && (
                <div style={{ marginTop: 8 }}>
                  <strong>Your questions for Richard:</strong> {questionsForRichard.trim()}
                </div>
              )}
            </Callout>
          ) : (
            <Fragment>
              <Text>
                Your completed answers are locked: they go to Richard exactly as you answered them. Add your email to get a CC copy, and use the
                question box for anything you'd like Richard to answer personally.
              </Text>
              <details
                style={{
                  marginTop: 10,
                  border: "1px solid " + theme.border.default,
                  borderRadius: 0,
                  padding: "10px 12px",
                  background: theme.bg.subtle,
                }}
              >
                <summary style={{ cursor: "pointer", fontWeight: 600, fontSize: 14, color: theme.text.primary }}>
                  Preview locked summary (read-only — answers cannot be altered)
                </summary>
                <pre
                  aria-readonly="true"
                  style={{
                    marginTop: 10,
                    padding: 10,
                    borderRadius: 0,
                    background: theme.bg.base,
                    border: "1px solid " + theme.border.default,
                    color: theme.text.primary,
                    fontSize: 12,
                    lineHeight: 1.5,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    maxHeight: 360,
                    overflow: "auto",
                    fontFamily: "inherit",
                  }}
                >
                  {lockedSummaryText}
                </pre>
              </details>

              <div style={{ marginTop: 14 }}>
                <label htmlFor="ltp-submit-email" style={{ display: "block", fontSize: 13, fontWeight: 600, color: theme.text.primary, marginBottom: 6 }}>
                  Your email (for your CC copy)
                </label>
                <input
                  id="ltp-submit-email"
                  type="email"
                  value={submitEmail}
                  placeholder="you@example.com"
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    setSubmitEmail(e.target.value);
                    if (submitError) setSubmitError("");
                  }}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: 0,
                    border: "1px solid " + theme.border.strong,
                    background: theme.bg.base,
                    color: theme.text.primary,
                    fontSize: 14,
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div style={{ marginTop: 12 }}>
                <label htmlFor="ltp-questions" style={{ display: "block", fontSize: 13, fontWeight: 600, color: theme.text.primary, marginBottom: 6 }}>
                  Questions for Richard (optional)
                </label>
                <textarea
                  id="ltp-questions"
                  rows={4}
                  value={questionsForRichard}
                  placeholder="Anything you'd like Richard to answer personally..."
                  onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setQuestionsForRichard(e.target.value)}
                  style={{
                    width: "100%",
                    padding: 12,
                    borderRadius: 0,
                    border: "1px solid " + theme.border.strong,
                    background: theme.bg.base,
                    color: theme.text.primary,
                    fontSize: 14,
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {submitError && (
                <div style={{ marginTop: 8, fontSize: 13, color: theme.text.primary }}>
                  <Status tone="warning">{submitError}</Status>
                </div>
              )}

              {submitStatus && (
                <div style={{ marginTop: 10 }}>
                  <Callout lead="Nothing was sent" tone="warning">
                    {submitStatus}
                  </Callout>
                </div>
              )}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 12 }}>
                <Button
                  label={submitting ? "Sending…" : "Send Locked Checkup & Questions to Richard"}
                  variant="primary"
                  onClick={sendLockedSubmission}
                  disabled={submitting}
                />
                <Button label={copiedLocked ? "✓ Read-Only Summary Copied!" : "Copy Read-Only Summary"} variant="quiet" onClick={copyLockedSummary} />
              </div>
            </Fragment>
          )}
        </Section>
        <p className="print-summary-disclaimer">{PRINT_DISCLAIMER}</p>
        </Fragment>
      )}

    </Page>
  );
}
