import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { trialBalance } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { PeriodPicker, defaultPeriod, type PeriodPickerValue } from "@/components/reports/PeriodPicker";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReportPage } from "@/components/branding/ReportPage";

export const Route = createFileRoute("/_authenticated/reports/trial-balance")({
  head: () => pageHead("Reports \u00b7 Trial Balance | eKhata", "Reports \u00b7 Trial Balance in eKhata: manage your business finances and daily operations."),
 component: TrialBalancePage });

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

  const buildPayload = () => ({
    title: "Trial Balance",
    subtitle: `${period.current.from} → ${period.current.to}`,
    filename: "trial-balance",
    meta: [
      { label: "Company", value: company?.name ?? "—" },
      { label: "Currency", value: currency },
      { label: "Period", value: `${period.current.from} → ${period.current.to}` },
      { label: "Status", value: balanced ? "Balanced" : `Δ ${fmt(totalDebit - totalCredit)}` },
    ],
    columns: [
      { header: "Code", key: "code" },
      { header: "Name", key: "name" },
      { header: "Class", key: "account_class" },
      { header: "Debit", key: "debit", align: "right" as const, format: (v: unknown) => fmt(Number(v ?? 0)) },
      { header: "Credit", key: "credit", align: "right" as const, format: (v: unknown) => fmt(Number(v ?? 0)) },
      { header: "Balance", key: "balance", align: "right" as const, format: (v: unknown) => fmt(Number(v ?? 0)) },
    ],
    rows: rows as unknown as Array<Record<string, unknown>>,
    totals: {
      code: "TOTAL",
      name: "",
      account_class: "",
      debit: fmt(totalDebit),
      credit: fmt(totalCredit),
      balance: balanced ? "Balanced" : `Δ ${fmt(totalDebit - totalCredit)}`,
    },
  });

  return (
    <ReportPage
      title="Trial Balance"
      subtitle="All ledger accounts with debit / credit totals"
      docType="trial-balance"
      exportPayload={buildPayload}
      meta={[
        { label: "Currency", value: currency },
        { label: "Period", value: `${period.current.from} → ${period.current.to}` },
        { label: "Status", value: balanced ? "Balanced" : "Out of balance" },
      ]}
      toolbar={<PeriodPicker value={period} onChange={setPeriod} showCompare={false} />}
    >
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
    </ReportPage>
  );
}

