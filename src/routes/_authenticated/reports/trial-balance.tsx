import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { trialBalance } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { PeriodPicker, defaultPeriod, type PeriodPickerValue } from "@/components/reports/PeriodPicker";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { exportToExcel, exportToPdf } from "@/lib/export";
import { Download, FileDown } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports/trial-balance")({ component: TrialBalancePage });

function TrialBalancePage() {
  const { companyId, branchId, company } = useActiveCompany();
  const currency = company?.base_currency_code ?? "USD";
  const [period, setPeriod] = useState<PeriodPickerValue>(() => defaultPeriod("month"));
  const branchArg = branchId ?? undefined;
  const fn = useServerFn(trialBalance);

  const q = useQuery({
    queryKey: ["tb", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, from: period.current.from, to: period.current.to, branchId: branchArg } }),
  });

  const rows = (q.data ?? []).filter((r) => Number(r.debit) !== 0 || Number(r.credit) !== 0);
  const totalDebit = rows.reduce((a, r) => a + Number(r.debit), 0);
  const totalCredit = rows.reduce((a, r) => a + Number(r.credit), 0);
  const balanced = Math.abs(totalDebit - totalCredit) < 0.01;
  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);

  const columns = [
    { header: "Code", accessor: (r: (typeof rows)[number]) => r.code },
    { header: "Name", accessor: (r: (typeof rows)[number]) => r.name },
    { header: "Class", accessor: (r: (typeof rows)[number]) => r.account_class },
    { header: "Debit", accessor: (r: (typeof rows)[number]) => r.debit },
    { header: "Credit", accessor: (r: (typeof rows)[number]) => r.credit },
    { header: "Balance", accessor: (r: (typeof rows)[number]) => r.balance },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Trial Balance</h1>
          <p className="text-sm text-muted-foreground">All ledger accounts with debit / credit totals</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportToExcel("trial-balance", columns, rows)}><Download className="h-4 w-4" /> Excel</Button>
          <Button variant="outline" size="sm" onClick={() => exportToPdf("Trial Balance", columns, rows)}><FileDown className="h-4 w-4" /> PDF</Button>
        </div>
      </div>

      <div className="rounded-lg border bg-background p-3">
        <PeriodPicker value={period} onChange={setPeriod} showCompare={false} />
      </div>

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Code</TableHead><TableHead>Name</TableHead>
            <TableHead>Class</TableHead>
            <TableHead className="text-right">Debit</TableHead>
            <TableHead className="text-right">Credit</TableHead>
            <TableHead className="text-right">Balance</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {q.isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-6 text-sm text-muted-foreground">Loading…</TableCell></TableRow>
            ) : rows.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-6 text-sm text-muted-foreground">No activity</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.account_id}>
                <TableCell className="font-mono text-xs">{r.code}</TableCell>
                <TableCell className="text-sm">{r.name}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{r.account_class}</TableCell>
                <TableCell className="text-right tabular-nums">{Number(r.debit) === 0 ? "—" : fmt(Number(r.debit))}</TableCell>
                <TableCell className="text-right tabular-nums">{Number(r.credit) === 0 ? "—" : fmt(Number(r.credit))}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.balance))}</TableCell>
              </TableRow>
            ))}
            <TableRow className="border-t-2 bg-muted/50">
              <TableCell colSpan={3} className="font-semibold">Totals</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{fmt(totalDebit)}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">{fmt(totalCredit)}</TableCell>
              <TableCell className={`text-right font-semibold tabular-nums ${balanced ? "text-emerald-600" : "text-red-600"}`}>
                {balanced ? "Balanced" : `Δ ${fmt(totalDebit - totalCredit)}`}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
