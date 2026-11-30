import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { expenseSummary } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { PeriodPicker, defaultPeriod, type PeriodPickerValue } from "@/components/reports/PeriodPicker";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { exportToExcel, exportToPdf, exportToCsv } from "@/lib/export";
import { Download, FileDown, FileText } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/reports/expense-summary")({
  head: () => pageHead("Reports \u00b7 Expense Summary | eKhata", "Reports \u00b7 Expense Summary in eKhata: manage your business finances and daily operations."),
 component: ExpenseSummaryPage });

function ExpenseSummaryPage() {
  const { companyId, branchId, company } = useActiveCompany();
  const currency = company?.base_currency_code ?? "USD";
  const [period, setPeriod] = useState<PeriodPickerValue>(() => defaultPeriod("month"));
  const branchArg = branchId ?? undefined;
  const fn = useServerFn(expenseSummary);

  const q = useQuery({
    queryKey: ["expsum", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, from: period.current.from, to: period.current.to, branchId: branchArg } }),
  });

  const rows = q.data ?? [];
  const total = rows.reduce((a, r) => a + Number(r.amount), 0);
  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);

  const columns = [
    { header: "Code", accessor: (r: typeof rows[number]) => r.code },
    { header: "Name", accessor: (r: typeof rows[number]) => r.name },
    { header: "Class", accessor: (r: typeof rows[number]) => r.account_class },
    { header: "Amount", accessor: (r: typeof rows[number]) => r.amount },
    { header: "Txn count", accessor: (r: typeof rows[number]) => r.txn_count },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Expense Analysis</h1>
          <p className="text-sm text-muted-foreground">Operating, other, and COGS expenses grouped by account for the period.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportToExcel("expense-summary", columns, rows)}><Download className="h-4 w-4" /> Excel</Button>
          <Button variant="outline" size="sm" onClick={() => exportToCsv("expense-summary", columns, rows)}><FileText className="h-4 w-4" /> CSV</Button>
          <Button variant="outline" size="sm" onClick={() => exportToPdf("Expense Analysis", columns, rows)}><FileDown className="h-4 w-4" /> PDF</Button>
        </div>
      </div>

      <div className="rounded-lg border bg-background p-3">
        <PeriodPicker value={period} onChange={setPeriod} showCompare={false} />
      </div>

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Code</TableHead><TableHead>Name</TableHead><TableHead>Class</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead className="text-right">Share</TableHead>
            <TableHead className="text-right">Txns</TableHead>
            <TableHead />
          </TableRow></TableHeader>
          <TableBody>
            {q.isLoading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-6 text-sm text-muted-foreground">Loading…</TableCell></TableRow>
            ) : rows.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-6 text-sm text-muted-foreground">No expenses in this period.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.account_id}>
                <TableCell className="font-mono text-xs">{r.code}</TableCell>
                <TableCell className="text-sm">{r.name}</TableCell>
                <TableCell><Badge variant="outline">{r.account_class}</Badge></TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.amount))}</TableCell>
                <TableCell className="text-right text-xs text-muted-foreground">{total > 0 ? ((Number(r.amount) / total) * 100).toFixed(1) : "0"}%</TableCell>
                <TableCell className="text-right text-xs">{r.txn_count}</TableCell>
                <TableCell className="text-right"><Link className="text-xs text-primary hover:underline" to="/reports/ledger">Drill →</Link></TableCell>
              </TableRow>
            ))}
            {rows.length > 0 && (
              <TableRow className="border-t-2 bg-muted/50">
                <TableCell colSpan={3} className="font-semibold">Total</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(total)}</TableCell>
                <TableCell />
                <TableCell />
                <TableCell />
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
