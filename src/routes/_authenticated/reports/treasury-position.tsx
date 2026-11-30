import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { treasuryPosition } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ReportPage } from "@/components/branding/ReportPage";

export const Route = createFileRoute("/_authenticated/reports/treasury-position")({
  head: () => pageHead("Reports \u00b7 Treasury Position | eKhata", "Reports \u00b7 Treasury Position in eKhata: manage your business finances and daily operations."),
 component: TreasuryPositionPage });

function TreasuryPositionPage() {
  const { companyId, branchId, company } = useActiveCompany();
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

  const buildPayload = () => ({
    title: "Treasury Position",
    subtitle: `As of ${asOf}`,
    filename: "treasury-position",
    meta: [
      { label: "Company", value: company?.name ?? "—" },
      { label: "As of", value: asOf },
      { label: "Accounts", value: String(rows.length) },
      { label: "Total closing", value: totalClose.toLocaleString() },
    ],
    columns: [
      { header: "Code", key: "code" },
      { header: "Name", key: "name" },
      { header: "Type", key: "account_type" },
      { header: "Currency", key: "currency_code" },
      { header: "Opening", key: "opening_balance", align: "right" as const, format: (v: unknown) => Number(v ?? 0).toLocaleString() },
      { header: "Inflow", key: "inflow", align: "right" as const, format: (v: unknown) => Number(v ?? 0).toLocaleString() },
      { header: "Outflow", key: "outflow", align: "right" as const, format: (v: unknown) => Number(v ?? 0).toLocaleString() },
      { header: "Closing", key: "closing_balance", align: "right" as const, format: (v: unknown) => Number(v ?? 0).toLocaleString() },
    ],
    rows: rows as unknown as Array<Record<string, unknown>>,
    totals: {
      code: "TOTAL",
      name: "",
      account_type: "",
      currency_code: "",
      opening_balance: "",
      inflow: "",
      outflow: "",
      closing_balance: totalClose.toLocaleString(),
    },
  });

  return (
    <ReportPage
      title="Treasury Position"
      subtitle="Balance per cash/bank account as of a given date"
      docType="treasury-position"
      exportPayload={buildPayload}
      meta={[
        { label: "As of", value: asOf },
        { label: "Accounts", value: String(rows.length) },
        { label: "Total closing", value: totalClose.toLocaleString() },
      ]}
      toolbar={
        <div className="flex items-end gap-2">
          <div>
            <label className="text-xs text-muted-foreground">As of</label>
            <Input type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} className="w-[160px]" />
          </div>
          <div className="ml-auto text-sm">Total closing across accounts: <b className="tabular-nums">{totalClose.toLocaleString()}</b></div>
        </div>
      }
    >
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
    </ReportPage>
  );
}

