import type { KpiSnapshot } from "./reports.functions";

export type Insight = {
  id: string;
  severity: "info" | "warning" | "critical" | "positive";
  title: string;
  message: string;
};

function pct(n: number | null): string {
  if (n === null || Number.isNaN(n)) return "n/a";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(1)}%`;
}

export function generateInsights(current: KpiSnapshot, previous?: KpiSnapshot | null): Insight[] {
  const out: Insight[] = [];

  if (previous) {
    if (previous.revenue !== 0) {
      const change = ((current.revenue - previous.revenue) / Math.abs(previous.revenue)) * 100;
      if (change <= -20) {
        out.push({
          id: "revenue-drop",
          severity: "critical",
          title: "Revenue dropped sharply",
          message: `Revenue decreased by ${pct(change)} versus the previous period.`,
        });
      } else if (change >= 10) {
        out.push({
          id: "revenue-growth",
          severity: "positive",
          title: "Revenue growing",
          message: `Revenue increased by ${pct(change)} versus the previous period.`,
        });
      }
    }

    if (previous.operating_expenses !== 0) {
      const change = ((current.operating_expenses - previous.operating_expenses) / Math.abs(previous.operating_expenses)) * 100;
      if (change >= 15) {
        out.push({
          id: "opex-spike",
          severity: "warning",
          title: "Operating expenses rising",
          message: `Operating expenses increased by ${pct(change)} versus the previous period.`,
        });
      }
    }

    const gmDelta = current.gross_margin_pct - previous.gross_margin_pct;
    if (Math.abs(gmDelta) >= 3) {
      out.push({
        id: "gross-margin",
        severity: gmDelta < 0 ? "warning" : "positive",
        title: gmDelta < 0 ? "Gross margin contracted" : "Gross margin expanded",
        message: `Gross margin moved ${gmDelta > 0 ? "up" : "down"} by ${Math.abs(gmDelta).toFixed(1)} percentage points.`,
      });
    }

    const nmDelta = current.net_margin_pct - previous.net_margin_pct;
    if (Math.abs(nmDelta) >= 3) {
      out.push({
        id: "net-margin",
        severity: nmDelta < 0 ? "warning" : "positive",
        title: nmDelta < 0 ? "Net margin contracted" : "Net margin expanded",
        message: `Net margin moved ${nmDelta > 0 ? "up" : "down"} by ${Math.abs(nmDelta).toFixed(1)} percentage points.`,
      });
    }
  }

  if (current.cash_position + current.bank_position < 0) {
    out.push({
      id: "negative-liquid",
      severity: "critical",
      title: "Cash & bank position is negative",
      message: "Combined cash and bank balances are below zero. Review pending payments urgently.",
    });
  }

  if (current.current_ratio !== null && current.current_ratio < 1) {
    out.push({
      id: "current-ratio-low",
      severity: "warning",
      title: "Current ratio below 1.0",
      message: `Current assets do not cover current liabilities (ratio ${current.current_ratio.toFixed(2)}).`,
    });
  }

  if (current.working_capital < 0) {
    out.push({
      id: "working-capital",
      severity: "warning",
      title: "Working capital is negative",
      message: "Short-term liabilities exceed short-term assets.",
    });
  }

  if (current.accounts_receivable > current.revenue && current.revenue > 0) {
    out.push({
      id: "ar-high",
      severity: "warning",
      title: "Receivables are outsized",
      message: "Outstanding receivables exceed period revenue — collections may be slowing.",
    });
  }

  if (current.net_profit > 0 && current.net_margin_pct >= 10) {
    out.push({
      id: "healthy-margin",
      severity: "positive",
      title: "Healthy net margin",
      message: `Net margin is ${current.net_margin_pct.toFixed(1)}% for the period.`,
    });
  }

  return out;
}
