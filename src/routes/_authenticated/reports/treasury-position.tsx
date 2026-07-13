import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { treasuryPosition } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { exportToExcel, exportToPdf, exportToCsv } from "@/lib/export";
import { Download, FileDown, FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports/treasury-position")({ component: TreasuryPositionPage });

function TreasuryPositionPage() {
  const { companyId, branchId } = useActiveCompany();
  const [asOf, setAsOf] = useState(() => new Date().toISOString().slice(0, 10));
  const branchArg = branchId ?? undefined;
  const fn = useServerFn(treasuryPosition);

  const q = useQuery({
    queryKey: ["tpos", companyId, asOf, branchArg],
    enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, asOf, branchId: branchArg } }),
  });

  const rows = q.data ?? [];
  const totalClose = rows.reduce((a, r) => a + Number(r.closing_balance), 0);

  const columns = [
    { header: "Code", accessor: (r: typeof rows[number]) => r.code },
    { header: "Name", accessor: (r: typeof rows[number]) => r.name },
    { header: "Type", accessor: (r: typeof rows[number]) => r.account_type },
    { header: "Currency", accessor: (r: typeof rows[number]) => r.currency_code },
    { header: "Opening", accessor: (r: typeof rows[number]) => r.opening_balance },
    { header: "Inflow", accessor: (r: typeof rows[number]) => r.inflow },
    { header: "Outflow", accessor: (r: typeof rows[number]) => r.outflow },
    { header: "Closing", accessor: (r: typeof rows[number]) => r.closing_balance },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Treasury Position</h1>
          <p className="text-sm text-muted-foreground">Balance per cash/bank account as of a given date, including in/outflows.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportToExcel("treasury-position", columns, rows)}><Download className="h-4 w-4" /> Excel</Button>
          <Button variant="outline" size="sm" onClick={() => exportToCsv("treasury-position", columns, rows)}><FileText className="h-4 w-4" /> CSV</Button>
          <Button variant="outline" size="sm" onClick={() => exportToPdf("Treasury Position", columns, rows)}><FileDown className="h-4 w-4" /> PDF</Button>
        </div>
      </div>

      <div className="rounded-lg border bg-background p-3 flex items-end gap-2">
        <div>
          <label className="text-xs text-muted-foreground">As of</label>
          <Input type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} className="w-[160px]" />
        </div>
        <div className="ml-auto text-sm">Total closing across accounts: <b className="tabular-nums">{totalClose.toLocaleString()}</b></div>
      </div>

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Code</TableHead><TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead>Ccy</TableHead>
            <TableHead className="text-right">Opening</TableHead>
            <TableHead className="text-right">Inflow</TableHead>
            <TableHead className="text-right">Outflow</TableHead>
            <TableHead className="text-right">Closing</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {q.isLoading ? (
              <TableRow><TableCell colSpan={8} className="text-center py-6 text-sm text-muted-foreground">Loading…</TableCell></TableRow>
            ) : rows.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="text-center py-6 text-sm text-muted-foreground">No treasury accounts.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.account_id}>
                <TableCell className="font-mono text-xs">{r.code}</TableCell>
                <TableCell className="text-sm">{r.name}</TableCell>
                <TableCell><Badge variant="outline">{r.account_type}</Badge></TableCell>
                <TableCell className="text-xs">{r.currency_code}</TableCell>
                <TableCell className="text-right tabular-nums">{Number(r.opening_balance).toLocaleString()}</TableCell>
                <TableCell className="text-right tabular-nums text-emerald-600">{Number(r.inflow).toLocaleString()}</TableCell>
                <TableCell className="text-right tabular-nums text-red-600">{Number(r.outflow).toLocaleString()}</TableCell>
                <TableCell className="text-right font-medium tabular-nums">{Number(r.closing_balance).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
