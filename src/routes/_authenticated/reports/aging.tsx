import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { aging, type AgingRow } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { exportToCsv, exportToExcel, exportToPdf } from "@/lib/export";
import { Download, FileDown, FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports/aging")({
  head: () => pageHead("Reports \u00b7 Aging | eKhata", "Reports \u00b7 Aging in eKhata: manage your business finances and daily operations."),
 component: AgingReport });

function AgingReport() {
  const { companyId, branchId, company } = useActiveCompany();
  const [asOf, setAsOf] = useState(new Date().toISOString().slice(0, 10));
  const currency = company?.base_currency_code ?? "USD";
  const branchArg = branchId ?? undefined;
  const fn = useServerFn(aging);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Aging Analysis</h1>
          <p className="text-sm text-muted-foreground">Receivables and payables bucketed by days past due</p>
        </div>
        <div className="flex items-end gap-2">
          <div>
            <label className="text-xs text-muted-foreground">As of</label>
            <Input type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} className="w-[160px]" />
          </div>
        </div>
      </div>

      <Tabs defaultValue="receivable">
        <TabsList>
          <TabsTrigger value="receivable">Receivables (AR)</TabsTrigger>
          <TabsTrigger value="payable">Payables (AP)</TabsTrigger>
        </TabsList>
        <TabsContent value="receivable">
          <AgingTable entity="receivable" companyId={companyId} branchArg={branchArg} asOf={asOf} fn={fn} currency={currency} />
        </TabsContent>
        <TabsContent value="payable">
          <AgingTable entity="payable" companyId={companyId} branchArg={branchArg} asOf={asOf} fn={fn} currency={currency} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AgingTable({
  entity, companyId, branchArg, asOf, fn, currency,
}: {
  entity: "receivable" | "payable"; companyId: string | null; branchArg: string | undefined;
  asOf: string; fn: (args: { data: { companyId: string; entity: "receivable" | "payable"; asOf: string; branchId?: string } }) => Promise<AgingRow[]>; currency: string;
}) {
  const q = useQuery({
    queryKey: ["aging", entity, companyId, asOf, branchArg],
    enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, entity, asOf, branchId: branchArg } }),
  });
  const rows = q.data ?? [];
  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(n));
  const totals = rows.reduce((a, r) => ({
    current_bucket: a.current_bucket + Number(r.current_bucket),
    d_30: a.d_30 + Number(r.d_30),
    d_60: a.d_60 + Number(r.d_60),
    d_90: a.d_90 + Number(r.d_90),
    over_90: a.over_90 + Number(r.over_90),
    total: a.total + Number(r.total),
  }), { current_bucket: 0, d_30: 0, d_60: 0, d_90: 0, over_90: 0, total: 0 });

  const columns = [
    { header: "Partner", accessor: (r: AgingRow) => r.partner_name },
    { header: "Current", accessor: (r: AgingRow) => Number(r.current_bucket) },
    { header: "1-30", accessor: (r: AgingRow) => Number(r.d_30) },
    { header: "31-60", accessor: (r: AgingRow) => Number(r.d_60) },
    { header: "61-90", accessor: (r: AgingRow) => Number(r.d_90) },
    { header: "90+", accessor: (r: AgingRow) => Number(r.over_90) },
    { header: "Total", accessor: (r: AgingRow) => Number(r.total) },
  ];

  return (
    <div className="space-y-2">
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => exportToCsv(`aging-${entity}`, columns, rows)}><FileText className="h-4 w-4" /> CSV</Button>
        <Button variant="outline" size="sm" onClick={() => exportToExcel(`aging-${entity}`, columns, rows)}><Download className="h-4 w-4" /> Excel</Button>
        <Button variant="outline" size="sm" onClick={() => exportToPdf(`Aging ${entity === "receivable" ? "AR" : "AP"}`, columns, rows)}><FileDown className="h-4 w-4" /> PDF</Button>
      </div>
      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Partner</TableHead>
              <TableHead className="text-right">Current</TableHead>
              <TableHead className="text-right">1-30</TableHead>
              <TableHead className="text-right">31-60</TableHead>
              <TableHead className="text-right">61-90</TableHead>
              <TableHead className="text-right">90+</TableHead>
              <TableHead className="text-right font-semibold">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.partner_id}>
                <TableCell className="text-sm">{r.partner_name}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.current_bucket))}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.d_30))}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.d_60))}</TableCell>
                <TableCell className="text-right tabular-nums text-amber-700">{fmt(Number(r.d_90))}</TableCell>
                <TableCell className="text-right tabular-nums text-red-600">{fmt(Number(r.over_90))}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(Number(r.total))}</TableCell>
              </TableRow>
            ))}
            {rows.length > 0 && (
              <TableRow className="bg-muted/50">
                <TableCell className="font-semibold">Totals</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(totals.current_bucket)}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(totals.d_30)}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(totals.d_60)}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(totals.d_90)}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(totals.over_90)}</TableCell>
                <TableCell className="text-right font-bold tabular-nums">{fmt(totals.total)}</TableCell>
              </TableRow>
            )}
            {rows.length === 0 && !q.isLoading && (
              <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground">No open balances as of this date.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
