import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { Fragment, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { balanceSheet } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { compare } from "@/lib/reports/periods";
import { cn } from "@/lib/utils";
import { ReportPage } from "@/components/branding/ReportPage";

export const Route = createFileRoute("/_authenticated/reports/balance-sheet")({
  head: () => pageHead("Reports \u00b7 Balance Sheet | eKhata", "Reports \u00b7 Balance Sheet in eKhata: manage your business finances and daily operations."),
 component: BalanceSheetPage });

const SECTION_LABELS: Record<string, string> = { assets: "Assets", liabilities: "Liabilities", equity: "Equity", other: "Other" };

function BalanceSheetPage() {
  const { companyId, branchId, company } = useActiveCompany();
  const currency = company?.base_currency_code ?? "USD";
  const branchArg = branchId ?? undefined;
  const today = new Date().toISOString().slice(0, 10);
  const lastYear = new Date(Date.now() - 365 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const [asOf, setAsOf] = useState(today);
  const [compareAs, setCompareAs] = useState(lastYear);
  const fn = useServerFn(balanceSheet);

  const cur = useQuery({
    queryKey: ["bs", companyId, asOf, branchArg],
    enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, asOf, branchId: branchArg } }),
  });
  const prev = useQuery({
    queryKey: ["bs-prev", companyId, compareAs, branchArg],
    enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, asOf: compareAs, branchId: branchArg } }),
  });

  const merged = useMemo(() => {
    const map = new Map<string, { section: string; code: string; name: string; current: number; previous: number }>();
    for (const r of cur.data ?? []) map.set(r.account_id, { section: r.section, code: r.code, name: r.name, current: Number(r.balance), previous: 0 });
    for (const r of prev.data ?? []) {
      const ex = map.get(r.account_id);
      if (ex) ex.previous = Number(r.balance);
      else map.set(r.account_id, { section: r.section, code: r.code, name: r.name, current: 0, previous: Number(r.balance) });
    }
    return Array.from(map.values());
  }, [cur.data, prev.data]);

  function sectionTotal(section: string) {
    return merged.filter((r) => r.section === section).reduce((a, r) => ({ current: a.current + r.current, previous: a.previous + r.previous }), { current: 0, previous: 0 });
  }
  const assets = sectionTotal("assets");
  const liabilities = sectionTotal("liabilities");
  const equity = sectionTotal("equity");
  const liabEquity = { current: liabilities.current + equity.current, previous: liabilities.previous + equity.previous };
  const balanced = Math.abs(assets.current - liabEquity.current) < 0.01;
  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);

  const buildPayload = () => ({
    title: "Balance Sheet",
    subtitle: `As of ${asOf}`,
    filename: "balance-sheet",
    meta: [
      { label: "Company", value: company?.name ?? "—" },
      { label: "Currency", value: currency },
      { label: "As of", value: asOf },
      { label: "Compare with", value: compareAs },
    ],
    columns: [
      { header: "Section", key: "section" },
      { header: "Code", key: "code" },
      { header: "Account", key: "name" },
      { header: "Current", key: "current", align: "right" as const, format: (v: unknown) => fmt(Number(v ?? 0)) },
      { header: "Previous", key: "previous", align: "right" as const, format: (v: unknown) => fmt(Number(v ?? 0)) },
    ],
    rows: merged as unknown as Array<Record<string, unknown>>,
    totals: {
      section: "Total Liabilities & Equity", code: "", name: balanced ? "Balanced" : "Out of balance",
      current: fmt(liabEquity.current), previous: fmt(liabEquity.previous),
    },
  });

  return (
    <ReportPage
      title="Balance Sheet"
      subtitle="Assets, liabilities, and equity as of a date"
      docType="balance-sheet"
      exportPayload={buildPayload}
      meta={[
        { label: "Currency", value: currency },
        { label: "As of", value: asOf },
        { label: "Compare", value: compareAs },
        { label: "Status", value: balanced ? "Balanced" : "Out of balance" },
      ]}
      toolbar={
        <div className="flex flex-wrap items-end gap-3">
          <div><label className="text-xs text-muted-foreground">As of</label><Input type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} className="w-[160px]" /></div>
          <div><label className="text-xs text-muted-foreground">Compare with</label><Input type="date" value={compareAs} onChange={(e) => setCompareAs(e.target.value)} className="w-[160px]" /></div>
        </div>
      }
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Account</TableHead>
            <TableHead className="text-right">Current</TableHead>
            <TableHead className="text-right">Previous</TableHead>
            <TableHead className="text-right">Variance</TableHead>
            <TableHead className="text-right">Var %</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(["assets", "liabilities", "equity"] as const).map((section) => {
            const rows = merged.filter((r) => r.section === section);
            if (rows.length === 0) return null;
            const total = sectionTotal(section);
            const v = compare(total.current, total.previous);
            return (
              <Fragment key={section}>
                <TableRow key={section} className="bg-muted/30">
                  <TableCell className="font-semibold">{SECTION_LABELS[section]}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{fmt(total.current)}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{fmt(total.previous)}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmt(v.absolute)}</TableCell>
                  <TableCell className={cn("text-right text-xs tabular-nums", v.percent !== null && (v.percent > 0 ? "text-emerald-600" : v.percent < 0 ? "text-red-600" : ""))}>
                    {v.percent === null ? "—" : `${v.percent > 0 ? "+" : ""}${v.percent.toFixed(1)}%`}
                  </TableCell>
                </TableRow>
                {rows.map((r) => {
                  const vr = compare(r.current, r.previous);
                  return (
                    <TableRow key={r.code + section}>
                      <TableCell className="pl-8 text-sm"><span className="font-mono text-xs text-muted-foreground mr-2">{r.code}</span>{r.name}</TableCell>
                      <TableCell className="text-right tabular-nums">{fmt(r.current)}</TableCell>
                      <TableCell className="text-right tabular-nums">{fmt(r.previous)}</TableCell>
                      <TableCell className="text-right tabular-nums text-xs">{fmt(vr.absolute)}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{vr.percent === null ? "—" : `${vr.percent.toFixed(1)}%`}</TableCell>
                    </TableRow>
                  );
                })}
              </Fragment>
            );
          })}
          <TableRow className="border-t-2 bg-muted/60">
            <TableCell className="font-semibold">Total Liabilities & Equity</TableCell>
            <TableCell className="text-right font-semibold tabular-nums">{fmt(liabEquity.current)}</TableCell>
            <TableCell className="text-right font-semibold tabular-nums">{fmt(liabEquity.previous)}</TableCell>
            <TableCell className={cn("text-right text-xs font-semibold", balanced ? "text-emerald-600" : "text-red-600")} colSpan={2}>
              {balanced ? "Balanced" : "Out of balance"}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </ReportPage>
  );
}
