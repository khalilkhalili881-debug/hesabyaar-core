import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { taxSummary } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { PeriodPicker, defaultPeriod, type PeriodPickerValue } from "@/components/reports/PeriodPicker";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { exportToExcel, exportToPdf, exportToCsv } from "@/lib/export";
import { Download, FileDown, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/reports/tax-summary")({
  head: () => pageHead("Reports \u00b7 Tax Summary | eKhata", "Reports \u00b7 Tax Summary in eKhata: manage your business finances and daily operations."),
 component: TaxSummaryPage });

function TaxSummaryPage() {
  const { companyId, branchId, company } = useActiveCompany();
  const currency = company?.base_currency_code ?? "USD";
  const [period, setPeriod] = useState<PeriodPickerValue>(() => defaultPeriod("month"));
  const branchArg = branchId ?? undefined;
  const fn = useServerFn(taxSummary);

  const q = useQuery({
    queryKey: ["taxsum", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, from: period.current.from, to: period.current.to, branchId: branchArg } }),
  });

  const rows = q.data ?? [];
  const totalOut = rows.reduce((a, r) => a + Number(r.output_tax), 0);
  const totalIn = rows.reduce((a, r) => a + Number(r.input_tax), 0);
  const totalNet = totalOut - totalIn;
  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);

  const columns = [
    { header: "Code", accessor: (r: typeof rows[number]) => r.tax_code ?? "" },
    { header: "Name", accessor: (r: typeof rows[number]) => r.tax_name ?? "" },
    { header: "Rate %", accessor: (r: typeof rows[number]) => r.tax_rate },
    { header: "Output taxable", accessor: (r: typeof rows[number]) => r.output_taxable },
    { header: "Output tax", accessor: (r: typeof rows[number]) => r.output_tax },
    { header: "Input taxable", accessor: (r: typeof rows[number]) => r.input_taxable },
    { header: "Input tax", accessor: (r: typeof rows[number]) => r.input_tax },
    { header: "Net", accessor: (r: typeof rows[number]) => r.net_tax },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Tax Summary</h1>
          <p className="text-sm text-muted-foreground">Output tax collected vs input tax paid, per tax rate.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportToExcel("tax-summary", columns, rows)}><Download className="h-4 w-4" /> Excel</Button>
          <Button variant="outline" size="sm" onClick={() => exportToCsv("tax-summary", columns, rows)}><FileText className="h-4 w-4" /> CSV</Button>
          <Button variant="outline" size="sm" onClick={() => exportToPdf("Tax Summary", columns, rows)}><FileDown className="h-4 w-4" /> PDF</Button>
        </div>
      </div>

      <div className="rounded-lg border bg-background p-3">
        <PeriodPicker value={period} onChange={setPeriod} showCompare={false} />
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Kpi title="Output tax (sales)" value={fmt(totalOut)} tone="emerald" />
        <Kpi title="Input tax (purchases)" value={fmt(totalIn)} tone="red" />
        <Kpi title="Net tax payable" value={fmt(totalNet)} tone={totalNet >= 0 ? "amber" : "emerald"} />
      </div>

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Code</TableHead><TableHead>Name</TableHead>
            <TableHead className="text-right">Rate</TableHead>
            <TableHead className="text-right">Output taxable</TableHead>
            <TableHead className="text-right">Output tax</TableHead>
            <TableHead className="text-right">Input taxable</TableHead>
            <TableHead className="text-right">Input tax</TableHead>
            <TableHead className="text-right">Net</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {q.isLoading ? (
              <TableRow><TableCell colSpan={8} className="text-center py-6 text-sm text-muted-foreground">Loading…</TableCell></TableRow>
            ) : rows.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="text-center py-6 text-sm text-muted-foreground">No taxed invoices in this period.</TableCell></TableRow>
            ) : rows.map((r, i) => (
              <TableRow key={r.tax_rate_id ?? `nil-${i}`}>
                <TableCell className="font-mono text-xs">{r.tax_code ?? "—"}</TableCell>
                <TableCell className="text-sm">{r.tax_name ?? "—"}</TableCell>
                <TableCell className="text-right text-xs">{r.tax_rate == null ? "—" : `${Number(r.tax_rate)}%`}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.output_taxable))}</TableCell>
                <TableCell className="text-right tabular-nums text-emerald-600">{fmt(Number(r.output_tax))}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.input_taxable))}</TableCell>
                <TableCell className="text-right tabular-nums text-red-600">{fmt(Number(r.input_tax))}</TableCell>
                <TableCell className="text-right font-medium tabular-nums">{fmt(Number(r.net_tax))}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function Kpi({ title, value, tone }: { title: string; value: string; tone: "emerald" | "red" | "amber" }) {
  const color = tone === "emerald" ? "text-emerald-600" : tone === "red" ? "text-red-600" : "text-amber-600";
  return (
    <div className="rounded-lg border bg-background p-4">
      <div className="text-xs uppercase text-muted-foreground">{title}</div>
      <div className={cn("mt-1 text-xl font-semibold tabular-nums", color)}>{value}</div>
    </div>
  );
}
