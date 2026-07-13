import type { KpiSnapshot } from "@/lib/reports/reports.functions";
import { compare, type Variance } from "@/lib/reports/periods";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export type KpiCardProps = {
  label: string;
  value: number;
  previous?: number | null;
  currency?: string;
  format?: "currency" | "percent" | "ratio" | "number";
  invertColor?: boolean; // for cost KPIs where up = bad
};

function fmt(n: number, format: KpiCardProps["format"], currency?: string) {
  if (Number.isNaN(n)) return "—";
  if (format === "percent") return `${n.toFixed(1)}%`;
  if (format === "ratio") return n.toFixed(2);
  if (format === "number") return Intl.NumberFormat().format(Math.round(n));
  return Intl.NumberFormat(undefined, {
    style: "currency", currency: currency || "USD", maximumFractionDigits: 0,
  }).format(n);
}

function TrendBadge({ v, invert }: { v: Variance; invert?: boolean }) {
  if (v.direction === "flat" || v.percent === null) {
    return <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Minus className="h-3 w-3" /> 0%</span>;
  }
  const good = invert ? v.direction === "down" : v.direction === "up";
  const Icon = v.direction === "up" ? TrendingUp : TrendingDown;
  return (
    <span className={cn(
      "inline-flex items-center gap-1 text-xs font-medium",
      good ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
    )}>
      <Icon className="h-3 w-3" />
      {v.percent > 0 ? "+" : ""}{v.percent.toFixed(1)}%
    </span>
  );
}

export function KpiCard({ label, value, previous, currency, format = "currency", invertColor }: KpiCardProps) {
  const v = previous !== undefined && previous !== null ? compare(value, previous) : null;
  return (
    <div className="rounded-lg border bg-background p-4">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-2 text-2xl font-semibold tabular-nums">{fmt(value, format, currency)}</div>
      {v && <div className="mt-1"><TrendBadge v={v} invert={invertColor} /></div>}
    </div>
  );
}

export function KpiGrid({ snapshot, previous, currency }: { snapshot: KpiSnapshot; previous?: KpiSnapshot | null; currency?: string }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      <KpiCard label="Total Revenue" value={snapshot.revenue} previous={previous?.revenue} currency={currency} />
      <KpiCard label="Total Expenses" value={snapshot.operating_expenses + snapshot.other_expenses} previous={previous ? previous.operating_expenses + previous.other_expenses : null} currency={currency} invertColor />
      <KpiCard label="Gross Profit" value={snapshot.gross_profit} previous={previous?.gross_profit} currency={currency} />
      <KpiCard label="Net Profit" value={snapshot.net_profit} previous={previous?.net_profit} currency={currency} />
      <KpiCard label="Operating Profit" value={snapshot.operating_profit} previous={previous?.operating_profit} currency={currency} />
      <KpiCard label="Gross Margin" value={snapshot.gross_margin_pct} previous={previous?.gross_margin_pct} format="percent" />
      <KpiCard label="Net Margin" value={snapshot.net_margin_pct} previous={previous?.net_margin_pct} format="percent" />
      <KpiCard label="Cash Position" value={snapshot.cash_position} previous={previous?.cash_position} currency={currency} />
      <KpiCard label="Bank Position" value={snapshot.bank_position} previous={previous?.bank_position} currency={currency} />
      <KpiCard label="Accounts Receivable" value={snapshot.accounts_receivable} previous={previous?.accounts_receivable} currency={currency} invertColor />
      <KpiCard label="Accounts Payable" value={snapshot.accounts_payable} previous={previous?.accounts_payable} currency={currency} invertColor />
      <KpiCard label="Inventory Value" value={snapshot.inventory_value} previous={previous?.inventory_value} currency={currency} />
      <KpiCard label="Working Capital" value={snapshot.working_capital} previous={previous?.working_capital} currency={currency} />
      <KpiCard label="Current Ratio" value={snapshot.current_ratio ?? 0} previous={previous?.current_ratio ?? null} format="ratio" />
      <KpiCard label="Quick Ratio" value={snapshot.quick_ratio ?? 0} previous={previous?.quick_ratio ?? null} format="ratio" />
    </div>
  );
}
