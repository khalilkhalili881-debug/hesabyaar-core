import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { kpiSnapshot, topN, cashFlowSummary } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { PeriodPicker, defaultPeriod, type PeriodPickerValue } from "@/components/reports/PeriodPicker";
import { KpiGrid } from "@/components/reports/KpiGrid";
import { generateInsights } from "@/lib/reports/insights";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, TrendingUp, Info, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/reports/cfo-dashboard")({
  head: () => pageHead("Reports \u00b7 CFO Dashboard | eKhata", "Reports \u00b7 CFO Dashboard in eKhata: manage your business finances and daily operations."),

  component: CFODashboard,
});

const SEVERITY_STYLE: Record<string, string> = {
  critical: "bg-red-50 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200",
  info: "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/40 dark:text-blue-200",
  positive: "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200",
};
const ICONS: Record<string, typeof Info> = {
  critical: AlertTriangle, warning: AlertTriangle, info: Info, positive: ShieldCheck,
};

function CFODashboard() {
  const { companyId, branchId, company } = useActiveCompany();
  const [period, setPeriod] = useState<PeriodPickerValue>(() => defaultPeriod("month"));
  const currency = company?.base_currency_code ?? "USD";

  const kpiFn = useServerFn(kpiSnapshot);
  const topFn = useServerFn(topN);
  const cfFn = useServerFn(cashFlowSummary);

  const branchArg = branchId ?? undefined;

  const kpiCurrent = useQuery({
    queryKey: ["kpi", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => kpiFn({ data: { companyId: companyId!, from: period.current.from, to: period.current.to, branchId: branchArg } }),
  });
  const kpiPrev = useQuery({
    queryKey: ["kpi-prev", companyId, period.previous, branchArg],
    enabled: !!companyId,
    queryFn: () => kpiFn({ data: { companyId: companyId!, from: period.previous.from, to: period.previous.to, branchId: branchArg } }),
  });
  const cfQuery = useQuery({
    queryKey: ["cashflow", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => cfFn({ data: { companyId: companyId!, from: period.current.from, to: period.current.to, branchId: branchArg } }),
  });
  const topCustomers = useQuery({
    queryKey: ["top-customers", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => topFn({ data: { companyId: companyId!, entity: "customer", from: period.current.from, to: period.current.to, branchId: branchArg, limit: 10 } }),
  });
  const topProducts = useQuery({
    queryKey: ["top-products", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => topFn({ data: { companyId: companyId!, entity: "product", from: period.current.from, to: period.current.to, branchId: branchArg, limit: 10 } }),
  });
  const topSuppliers = useQuery({
    queryKey: ["top-suppliers", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => topFn({ data: { companyId: companyId!, entity: "supplier", from: period.current.from, to: period.current.to, branchId: branchArg, limit: 10 } }),
  });
  const topExpenses = useQuery({
    queryKey: ["top-expenses", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => topFn({ data: { companyId: companyId!, entity: "expense", from: period.current.from, to: period.current.to, branchId: branchArg, limit: 10 } }),
  });

  const insights = useMemo(() => {
    if (!kpiCurrent.data) return [];
    return generateInsights(kpiCurrent.data, kpiPrev.data ?? null);
  }, [kpiCurrent.data, kpiPrev.data]);

  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(n);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">CFO Dashboard</h1>
        <p className="text-sm text-muted-foreground">Executive KPIs, trends, insights, and top movers</p>
      </div>

      <div className="rounded-lg border bg-background p-3">
        <PeriodPicker value={period} onChange={setPeriod} />
        <div className="mt-2 text-xs text-muted-foreground">
          Comparing <b>{period.current.from}</b> → <b>{period.current.to}</b> vs <b>{period.previous.from}</b> → <b>{period.previous.to}</b>
        </div>
      </div>

      {kpiCurrent.isLoading ? (
        <div className="rounded-lg border bg-background p-8 text-center text-sm text-muted-foreground">Loading KPIs…</div>
      ) : kpiCurrent.data ? (
        <KpiGrid snapshot={kpiCurrent.data} previous={kpiPrev.data ?? null} currency={currency} />
      ) : null}

      {/* Cash flow */}
      {cfQuery.data && (
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border bg-background p-4">
            <div className="text-xs uppercase text-muted-foreground">Cash Inflow</div>
            <div className="mt-1 text-xl font-semibold tabular-nums text-emerald-600">{fmt(Number(cfQuery.data.inflow))}</div>
          </div>
          <div className="rounded-lg border bg-background p-4">
            <div className="text-xs uppercase text-muted-foreground">Cash Outflow</div>
            <div className="mt-1 text-xl font-semibold tabular-nums text-red-600">{fmt(Number(cfQuery.data.outflow))}</div>
          </div>
          <div className="rounded-lg border bg-background p-4">
            <div className="text-xs uppercase text-muted-foreground">Net Cash Flow</div>
            <div className={cn("mt-1 text-xl font-semibold tabular-nums",
              Number(cfQuery.data.net) >= 0 ? "text-emerald-600" : "text-red-600")}>{fmt(Number(cfQuery.data.net))}</div>
          </div>
        </div>
      )}

      {/* Insights */}
      {insights.length > 0 && (
        <div className="rounded-lg border bg-background p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium">
            <TrendingUp className="h-4 w-4" /> Financial insights
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            {insights.map((ins) => {
              const Icon = ICONS[ins.severity] ?? Info;
              return (
                <div key={ins.id} className={cn("rounded-md border px-3 py-2 text-sm", SEVERITY_STYLE[ins.severity])}>
                  <div className="flex items-center gap-2 font-medium"><Icon className="h-4 w-4" /> {ins.title}</div>
                  <div className="text-xs opacity-80 mt-0.5">{ins.message}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Top-N */}
      <div className="grid gap-3 lg:grid-cols-2">
        <TopNCard title="Top 10 Customers" rows={topCustomers.data ?? []} currency={currency} />
        <TopNCard title="Top 10 Products" rows={topProducts.data ?? []} currency={currency} />
        <TopNCard title="Top 10 Suppliers" rows={topSuppliers.data ?? []} currency={currency} />
        <TopNCard title="Top 10 Expenses" rows={topExpenses.data ?? []} currency={currency} />
      </div>
    </div>
  );
}

function TopNCard({ title, rows, currency }: { title: string; rows: Array<{ id: string; label: string; amount: number }>; currency: string }) {
  const total = rows.reduce((a, r) => a + Number(r.amount), 0);
  return (
    <div className="rounded-lg border bg-background">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="text-sm font-medium">{title}</div>
        <Badge variant="outline">Total {Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(total)}</Badge>
      </div>
      <Table>
        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead className="text-right">Amount</TableHead><TableHead className="text-right">Share</TableHead></TableRow></TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow><TableCell colSpan={3} className="text-center text-sm text-muted-foreground py-6">No data</TableCell></TableRow>
          ) : rows.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="text-sm">{r.label}</TableCell>
              <TableCell className="text-right tabular-nums">{Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(r.amount))}</TableCell>
              <TableCell className="text-right text-xs text-muted-foreground">{total > 0 ? ((Number(r.amount) / total) * 100).toFixed(1) : "0"}%</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
