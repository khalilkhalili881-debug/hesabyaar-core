import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { equityChanges } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { PeriodPicker, defaultPeriod, type PeriodPickerValue } from "@/components/reports/PeriodPicker";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { exportToExcel, exportToPdf, exportToCsv } from "@/lib/export";
import { Download, FileDown, FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports/equity-changes")({
  head: () => pageHead("Reports \u00b7 Equity Changes | eKhata", "Reports \u00b7 Equity Changes in eKhata: manage your business finances and daily operations."),
 component: EquityChangesPage });

function EquityChangesPage() {
  const { companyId, branchId, company } = useActiveCompany();
  const currency = company?.base_currency_code ?? "USD";
  const [period, setPeriod] = useState<PeriodPickerValue>(() => defaultPeriod("year"));
  const branchArg = branchId ?? undefined;
  const fn = useServerFn(equityChanges);

  const q = useQuery({
    queryKey: ["equity", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, from: period.current.from, to: period.current.to, branchId: branchArg } }),
  });

  const rows = q.data ?? [];
  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);
  const total = (k: keyof typeof rows[number]) => rows.reduce((a, r) => a + Number((r as any)[k] ?? 0), 0);

  const columns = [
    { header: "Code", accessor: (r: typeof rows[number]) => r.code },
    { header: "Name", accessor: (r: typeof rows[number]) => r.name },
    { header: "Opening", accessor: (r: typeof rows[number]) => r.opening_balance },
    { header: "Contributions", accessor: (r: typeof rows[number]) => r.contributions },
    { header: "Distributions", accessor: (r: typeof rows[number]) => r.distributions },
    { header: "Net Profit Share", accessor: (r: typeof rows[number]) => r.net_profit_share },
    { header: "Closing", accessor: (r: typeof rows[number]) => r.closing_balance },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Statement of Changes in Equity</h1>
          <p className="text-sm text-muted-foreground">Movement of equity accounts, including net profit allocation for the period.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportToExcel("equity-changes", columns, rows)}><Download className="h-4 w-4" /> Excel</Button>
          <Button variant="outline" size="sm" onClick={() => exportToCsv("equity-changes", columns, rows)}><FileText className="h-4 w-4" /> CSV</Button>
          <Button variant="outline" size="sm" onClick={() => exportToPdf("Statement of Changes in Equity", columns, rows)}><FileDown className="h-4 w-4" /> PDF</Button>
        </div>
      </div>

      <div className="rounded-lg border bg-background p-3">
        <PeriodPicker value={period} onChange={setPeriod} showCompare={false} />
      </div>

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Code</TableHead><TableHead>Name</TableHead>
            <TableHead className="text-right">Opening</TableHead>
            <TableHead className="text-right">Contributions</TableHead>
            <TableHead className="text-right">Distributions</TableHead>
            <TableHead className="text-right">Net Profit Share</TableHead>
            <TableHead className="text-right">Closing</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {q.isLoading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-6 text-sm text-muted-foreground">Loading…</TableCell></TableRow>
            ) : rows.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-6 text-sm text-muted-foreground">No equity accounts.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.account_id}>
                <TableCell className="font-mono text-xs">{r.code}</TableCell>
                <TableCell className="text-sm">{r.name}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.opening_balance))}</TableCell>
                <TableCell className="text-right tabular-nums text-emerald-600">{fmt(Number(r.contributions))}</TableCell>
                <TableCell className="text-right tabular-nums text-red-600">{fmt(Number(r.distributions))}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.net_profit_share))}</TableCell>
                <TableCell className="text-right font-medium tabular-nums">{fmt(Number(r.closing_balance))}</TableCell>
              </TableRow>
            ))}
            {rows.length > 0 && (
              <TableRow className="border-t-2 bg-muted/50">
                <TableCell colSpan={2} className="font-semibold">Total</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(total("opening_balance"))}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(total("contributions"))}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(total("distributions"))}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(total("net_profit_share"))}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(total("closing_balance"))}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
