import type { CSSProperties, ReactNode } from "react";
import { theme } from "./theme";

export const PRINT_DISCLAIMER =
  "For general educational and discussion purposes only. Not professional financial, tax, insurance, or legal advice. Do not act on this printout without review by your own qualified Canadian professionals. Lifetime Purpose accepts no liability for decisions made after using this material.";

export const SITE_DISCLAIMER =
  "Lifetime Purpose is strictly for general informational, educational, and discussion purposes only. Nothing on this website, in the checkup, in any printout, or in any follow-up email is personalized financial, investment, tax, accounting, insurance, or legal advice. Richard / Lifetime Purpose is not a licensed financial advisor, portfolio manager, investment dealer, CPA, insurance broker, or lawyer, and no advisory, fiduciary, or client relationship is created by using this site. Do not act on any figure or idea here without first consulting your own qualified, licensed Canadian professionals. Lifetime Purpose is independent and is not affiliated with any franchisor, employer, or financial institution. Use of this site is entirely at your own risk.";

export const DISCLAIMER_OPENING =
  "The following is a gathering of information from one young man from St. Catharines who didn't believe in himself enough to start his own business, so he saved aggressively to be financially secure and chase the dream knowing that even if it failed, he could still pursue it.";

export const SUMMARY_DISCLAIMER =
  "DISCLAIMER: This summary is for general educational and discussion purposes only. It is not personalized financial, investment, tax, accounting, insurance, or legal advice. Do not act on it without review by your own qualified, licensed Canadian professionals. Lifetime Purpose accepts no liability for decisions made after using this material.";

export function Page({
  title,
  summary,
  width = "column",
  printView,
  children,
}: {
  title: string;
  summary?: string;
  width?: "column" | "wide";
  printView?: string;
  children: ReactNode;
}) {
  return (
    <div className={"page " + (width === "wide" ? "page-wide" : "page-column") + (printView ? " print-view-" + printView : "")}>
      <header className="checkup-header no-print">
        <a className="logo" href="../">
          LIFE TIME PURPOSE
        </a>
        <a className="back-link" href="../">
          Back to Lifetime Purpose
        </a>
      </header>
      <div className="page-hero">
        <p className="eyebrow">Canadian Financial Health Checkup</p>
        <h1>{title}</h1>
        {summary ? <p className="page-summary">{summary}</p> : null}
      </div>
      <div className="page-body">{children}</div>
      <footer className="checkup-footer no-print">
        <div className="checkup-footer-row">
          <span>© 2026 Lifetime Purpose</span>
          <a href="../">Back to Lifetime Purpose</a>
        </div>
        <div className="site-disclaimer">
          <p className="site-disclaimer-lead">
            <strong>Don't believe anything I tell you.</strong> {DISCLAIMER_OPENING}
          </p>
          <p>{SITE_DISCLAIMER}</p>
        </div>
      </footer>
      <div className="print-running-disclaimer">{PRINT_DISCLAIMER}</div>
    </div>
  );
}

export function Section({
  heading,
  caption,
  children,
}: {
  heading?: string;
  caption?: string;
  children: ReactNode;
}) {
  return (
    <section className="section">
      {heading ? <h2>{heading}</h2> : null}
      {caption ? <p className="section-caption">{caption}</p> : null}
      {children}
    </section>
  );
}

export function Text({ children }: { children: ReactNode }) {
  return <p className="body-text">{children}</p>;
}

export function Callout({
  lead,
  tone = "info",
  children,
}: {
  lead?: string;
  tone?: "info" | "warning" | "success";
  children: ReactNode;
}) {
  return (
    <div className={"callout callout-" + tone}>
      {lead ? <div className="callout-lead">{lead}</div> : null}
      <div className="callout-body">{children}</div>
    </div>
  );
}

export function Divider() {
  return <hr className="divider" />;
}

export function Button({
  label,
  variant = "primary",
  onClick,
  disabled,
}: {
  label: string;
  variant?: "primary" | "quiet";
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className={variant === "primary" ? "cta" : "btn-quiet"}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="plain-list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="numbered-list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ol>
  );
}

export function Status({
  tone,
  children,
}: {
  tone: "danger" | "warning" | "success";
  children: ReactNode;
}) {
  return <span className={"status status-" + tone}>{children}</span>;
}

type TableCell = string | { text: string; tone?: "success" | "warning" | "danger" };

export function Table({
  columns,
  align,
  rows,
}: {
  columns: string[];
  align?: Array<"start" | "end">;
  rows: TableCell[][];
}) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={col} style={{ textAlign: align?.[i] === "end" ? "right" : "left" }}>
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => {
                const text = typeof cell === "string" ? cell : cell.text;
                const tone = typeof cell === "string" ? undefined : cell.tone;
                return (
                  <td
                    key={ci}
                    className={tone ? "tone-" + tone : undefined}
                    style={{ textAlign: align?.[ci] === "end" ? "right" : "left" }}
                  >
                    {text}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Metrics({
  metrics,
}: {
  metrics: Array<{
    value: string;
    label: string;
    detail?: string;
    tone?: "danger" | "warning" | "success";
  }>;
}) {
  return (
    <div className="metrics">
      {metrics.map((m) => (
        <div key={m.label} className={"metric" + (m.tone ? " metric-" + m.tone : "")}>
          <div className="metric-value">{m.value}</div>
          <div className="metric-label">{m.label}</div>
          {m.detail ? <div className="metric-detail">{m.detail}</div> : null}
        </div>
      ))}
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: Array<{ value: T; label: string }>;
}) {
  return (
    <div className="segmented" role="tablist">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={value === opt.value ? "segmented-btn is-active" : "segmented-btn"}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function LinkCards({
  links,
}: {
  links: Array<{ title: string; site: string; href: string; mark?: string }>;
}) {
  return (
    <div className="link-cards">
      {links.map((link) => (
        <a key={link.href + link.title} className="link-card" href={link.href} target="_blank" rel="noreferrer">
          {link.mark ? <div className="link-mark">{link.mark}</div> : null}
          <div className="link-title">{link.title}</div>
          <div className="link-site">{link.site}</div>
        </a>
      ))}
    </div>
  );
}

export const uiTheme = theme;
export type { CSSProperties };
