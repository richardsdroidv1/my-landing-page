/**
 * Lightweight GA4 helper. Events are strictly anonymous: never send answers,
 * dollar amounts, emails, question text, or summary content.
 */

type GtagFn = (...args: unknown[]) => void;

function getGtag(): GtagFn | null {
  if (typeof window !== "undefined" && typeof (window as any).gtag === "function") {
    return (window as any).gtag as GtagFn;
  }
  return null;
}

function trackEvent(name: string, params?: Record<string, string | number>): void {
  const gtag = getGtag();
  if (!gtag) return;
  try {
    if (params) gtag("event", name, params);
    else gtag("event", name);
  } catch {
    // Analytics must never interrupt the checkup.
  }
}

/** Visitor began their own checkup (not a sample profile). */
export function trackCheckupStart(): void {
  trackEvent("checkup_start");
}

/** Visitor advanced through a question in their own checkup. */
export function trackCheckupQuestionStep(questionId: string, stepNumber: number): void {
  trackEvent("checkup_question_step", {
    question_id: questionId,
    step_number: stepNumber,
  });
}

/** Visitor finished their own checkup and reached Results. */
export function trackCheckupComplete(): void {
  trackEvent("checkup_complete");
}

/** Visitor clicked print on a professional one-pager. */
export function trackOnePagerPrint(sheet: string): void {
  trackEvent("one_pager_print", { sheet });
}

/** Locked Tab 3 submission returned 2xx. */
export function trackLockedSummarySent(): void {
  trackEvent("locked_summary_sent");
}
