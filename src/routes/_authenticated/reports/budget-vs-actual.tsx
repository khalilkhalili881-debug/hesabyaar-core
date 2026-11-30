import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { budgetVsActual, listBudgets, type BudgetActualRow } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { exportToCsv, exportToExcel, exportToPdf } from "@/lib/export";
import { Download, FileDown, FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports/budget-vs-actual")({
  head: () => pageHead("Reports \u00b7 Budget Vs Actual | eKhata", "Reports \u00b7 Budget Vs Actual in eKhata: manage your business finances and daily operations."),
 component: BudgetVsActualPage });

const REVENUE_LIKE = new Set(["revenue", "other_income"]);

function BudgetVsActualPage() {
  const { companyId, branchId, company } = useActiveCompany();
  const [budgetId, setBudgetId] = useState<string>("");
  const currency = company?.base_currency_code ?? "USD";
  const branchArg = branchId ?? undefined;

  const listFn = useServerFn(listBudgets);
  const dataFn = useServerFn(budgetVsActual);
  const budgetsQ = useQuery({
    queryKey: ["budgets", companyId],
    enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId! } }),
  });
  const dataQ = useQuery({
    queryKey: ["bva", companyId, budgetId, branchArg],
    enabled: !!companyId && !!budgetId,
    queryFn: () => dataFn({ data: { companyId: companyId!, budgetId, branchId: branchArg } }),
  });

  const rows = dataQ.data ?? [];
  const aggregated = useMemo(() => {
    const map = new Map<string, BudgetActualRow & { count: number }>();
    for (const r of rows) {
      const existing = map.get(r.account_id);
      if (existing) {
        existing.budget_amount = Number(existing.budget_amount) + Number(r.budget_amount);
        existing.actual_amount = Number(existing.actual_amount) + Number(r.actual_amount);
        existing.variance = existing.actual_amount - existing.budget_amount;
        existing.variance_pct = existing.budget_amount === 0 ? null : (existing.variance / Math.abs(existing.budget_amount)) * 100;
      } else {
        map.set(r.account_id, { ...r, count: 1 });
      }
    }
    return Array.from(map.values());
  }, [rows]);

  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(n));
  const totals = aggregated.reduce((a, r) => ({
    budget: a.budget + Number(r.budget_amount),
    actual: a.actual + Number(r.actual_amount),
  }), { budget: 0, actual: 0 });
  const totalVar = totals.actual - totals.budget;

  const columns = [
    { header: "Code", accessor: (r: (typeof aggregated)[number]) => r.code },
    { header: "Account", accessor: (r: (typeof aggregated)[number]) => r.name },
    { header: "Class", accessor: (r: (typeof aggregated)[number]) => r.account_class },
    { header: "Budget", accessor: (r: (typeof aggregated)[number]) => Number(r.budget_amount) },
    { header: "Actual", accessor: (r: (typeof aggregated)[number]) => Number(r.actual_amount) },
    { header: "Variance", accessor: (r: (typeof aggregated)[number]) => Number(r.variance) },
    { header: "Variance %", accessor: (r: (typeof aggregated)[number]) => r.variance_pct ?? "" },
  ];

  function favorabilityFor(row: (typeof aggregated)[number]) {
    // For revenue/income: actual > budget is favorable. For expenses: actual < budget is favorable.
    const isRev = REVENUE_LIKE.has(row.account_class);
    const v = row.variance;
    if (Math.abs(v) < 0.005) return { label: "On plan", tone: "text-muted-foreground" };
    const favorable = isRev ? v > 0 : v < 0;
    return favorable
      ? { label: "Favorable", tone: "text-emerald-600" }
      : { label: "Unfavorable", tone: "text-red-600" };
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Budget vs Actual</h1>
          <p className="text-sm text-muted-foreground">Compare posted actuals to any active budget</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={!rows.length} onClick={() => exportToCsv("budget-vs-actual", columns, aggregated)}><FileText className="h-4 w-4" /> CSV</Button>
          <Button variant="outline" size="sm" disabled={!rows.length} onClick={() => exportToExcel("budget-vs-actual", columns, aggregated)}><Download className="h-4 w-4" /> Excel</Button>
          <Button variant="outline" size="sm" disabled={!rows.length} onClick={() => exportToPdf("Budget vs Actual", columns, aggregated)}><FileDown className="h-4 w-4" /> PDF</Button>
        </div>
      </div>

      <div className="rounded-lg border bg-background p-3">
        <div className="w-[360px] max-w-full">
          <label className="text-xs text-muted-foreground">Budget</label>
          <Select value={budgetId} onValueChange={setBudgetId}>
            <SelectTrigger><SelectValue placeholder="Select a budget…" /></SelectTrigger>
            <SelectContent>
              {(budgetsQ.data ?? []).map((b: { id: string; name: string; start_date: string; end_date: string; status: string }) => (
                <SelectItem key={b.id} value={b.id}>
                  {b.name} <span className="ml-2 text-xs text-muted-foreground">({b.start_date} → {b.end_date}, {b.status})</span>
                </SelectItem>
              ))}
              {(budgetsQ.data ?? []).length === 0 && (
                <div className="p-4 text-xs text-muted-foreground">No budgets have been created yet.</div>
              )}
            </SelectContent>
          </Select>
        </div>
      </div>

      {budgetId && (
        <div className="grid gap-3 md:grid-cols-3">
          <SummaryCard label="Total Budget" value={fmt(totals.budget)} />
          <SummaryCard label="Total Actual" value={fmt(totals.actual)} />
          <SummaryCard
            label="Net Variance"
            value={fmt(totalVar)}
            tone={totalVar > 0 ? "text-emerald-600" : totalVar < 0 ? "text-red-600" : undefined}
          />
        </div>
      )}

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Account</TableHead>
              <TableHead className="text-right">Budget</TableHead>
              <TableHead className="text-right">Actual</TableHead>
              <TableHead className="text-right">Variance</TableHead>
              <TableHead className="text-right">Var %</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {aggregated.map((r) => {
              const f = favorabilityFor(r);
              return (
                <TableRow key={r.account_id}>
                  <TableCell className="text-sm">
                    <span className="font-mono text-xs text-muted-foreground mr-2">{r.code}</span>{r.name}
                    <div className="text-[10px] uppercase text-muted-foreground">{r.account_class}</div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{fmt(Number(r.budget_amount))}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmt(Number(r.actual_amount))}</TableCell>
                  <TableCell className={cn("text-right tabular-nums", f.tone)}>{fmt(Number(r.variance))}</TableCell>
                  <TableCell className={cn("text-right tabular-nums text-xs", f.tone)}>
                    {r.variance_pct === null ? "—" : `${Number(r.variance_pct) > 0 ? "+" : ""}${Number(r.variance_pct).toFixed(1)}%`}
                  </TableCell>
                  <TableCell className={cn("text-xs font-medium", f.tone)}>{f.label}</TableCell>
                </TableRow>
              );
            })}
            {budgetId && aggregated.length === 0 && !dataQ.isLoading && (
              <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground">No budget lines or postings in this period.</TableCell></TableRow>
            )}
            {!budgetId && (
              <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground">Select a budget to compare against actuals.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-lg border bg-background p-4">
      <div className="text-xs uppercase text-muted-foreground">{label}</div>
      <div className={cn("mt-1 text-2xl font-semibold tabular-nums", tone)}>{value}</div>
    </div>
  );
}
