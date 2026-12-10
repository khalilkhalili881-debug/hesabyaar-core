import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { Fragment, useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { pnl } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { PeriodPicker, defaultPeriod, type PeriodPickerValue } from "@/components/reports/PeriodPicker";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { compare } from "@/lib/reports/periods";
import { cn } from "@/lib/utils";
import { ReportPage } from "@/components/branding/ReportPage";

export const Route = createFileRoute("/_authenticated/reports/pnl")({
  head: () => pageHead("Reports \u00b7 Profit & Loss | eKhata", "Reports \u00b7 Profit & Loss in eKhata: manage your business finances and daily operations."),
 component: PnlReport });

const SECTIONS = [
  { key: "revenue", label: "Revenue", sign: 1 },
  { key: "contra", label: "Sales Returns & Discounts", sign: -1 },
  { key: "cogs", label: "Cost of Sales", sign: -1 },
  { key: "operating_expense", label: "Operating Expenses", sign: -1 },
  { key: "other_income", label: "Other Income", sign: 1 },
  { key: "other_expense", label: "Other Expenses", sign: -1 },
  { key: "tax", label: "Tax", sign: -1 },
] as const;

function PnlReport() {
  const { companyId, branchId, company } = useActiveCompany();
  const [period, setPeriod] = useState<PeriodPickerValue>(() => defaultPeriod("month"));
  const currency = company?.base_currency_code ?? "USD";
  const fn = useServerFn(pnl);
  const branchArg = branchId ?? undefined;

  const cur = useQuery({
    queryKey: ["pnl", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, from: period.current.from, to: period.current.to, branchId: branchArg } }),
  });
  const prev = useQuery({
    queryKey: ["pnl-prev", companyId, period.previous, branchArg],
    enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, from: period.previous.from, to: period.previous.to, branchId: branchArg } }),
  });

  const merged = useMemo(() => {
    const map = new Map<string, { section: string; code: string; name: string; current: number; previous: number }>();
    for (const r of cur.data ?? []) {
      map.set(r.account_id, { section: r.section, code: r.code, name: r.name, current: Number(r.amount), previous: 0 });
    }
    for (const r of prev.data ?? []) {
      const existing = map.get(r.account_id);
      if (existing) existing.previous = Number(r.amount);
      else map.set(r.account_id, { section: r.section, code: r.code, name: r.name, current: 0, previous: Number(r.amount) });
    }
    return Array.from(map.values());
  }, [cur.data, prev.data]);

  function sumBySection(rows: typeof merged, section: string) {
    return rows.filter((r) => r.section === section).reduce((a, r) => ({ current: a.current + r.current, previous: a.previous + r.previous }), { current: 0, previous: 0 });
  }

  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);

  const revenue = sumBySection(merged, "revenue");
  const cogs = sumBySection(merged, "cogs");
  const opex = sumBySection(merged, "operating_expense");
  const otherInc = sumBySection(merged, "other_income");
  const otherExp = sumBySection(merged, "other_expense");
  const tax = sumBySection(merged, "tax");
  const contra = sumBySection(merged, "contra");
  // Returns and discounts reduce revenue before gross profit.
  const netRevenue = { current: revenue.current - contra.current, previous: revenue.previous - contra.previous };
  const gp = { current: netRevenue.current - cogs.current, previous: netRevenue.previous - cogs.previous };
  const op = { current: gp.current - opex.current, previous: gp.previous - opex.previous };
  const net = {
    current: op.current + otherInc.current - otherExp.current - tax.current,
    previous: op.previous + otherInc.previous - otherExp.previous - tax.previous,
  };

  const buildPayload = () => ({
    title: "Profit & Loss",
    subtitle: `${period.current.from} → ${period.current.to}`,
    filename: "profit-and-loss",
    meta: [
      { label: "Company", value: company?.name ?? "—" },
      { label: "Currency", value: currency },
      { label: "Period", value: `${period.current.from} → ${period.current.to}` },
      { label: "Comparative", value: `${period.previous.from} → ${period.previous.to}` },
    ],
    columns: [
      { header: "Section", key: "section" },
      { header: "Code", key: "code" },
      { header: "Account", key: "name" },
      { header: "Current", key: "current", align: "right" as const, format: (v: unknown) => fmt(Number(v ?? 0)) },
      { header: "Previous", key: "previous", align: "right" as const, format: (v: unknown) => fmt(Number(v ?? 0)) },
      { header: "Variance", key: "variance", align: "right" as const, format: (_: unknown, r: Record<string, unknown>) => fmt(Number(r.current ?? 0) - Number(r.previous ?? 0)) },
    ],
    rows: merged as unknown as Array<Record<string, unknown>>,
    totals: {
      section: "Net Profit",
      code: "",
      name: "",
      current: fmt(net.current),
      previous: fmt(net.previous),
      variance: fmt(net.current - net.previous),
    },
  });

  return (
    <ReportPage
      title="Profit & Loss"
      subtitle="Comparative income statement"
      docType="pnl"
      exportPayload={buildPayload}
      toolbar={<PeriodPicker value={period} onChange={setPeriod} />}
      meta={[
        { label: "Currency", value: currency },
        { label: "Period", value: `${period.current.from} → ${period.current.to}` },
        { label: "Compare", value: `${period.previous.from} → ${period.previous.to}` },
      ]}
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
          {SECTIONS.map((s) => {
            const rows = merged.filter((r) => r.section === s.key);
            if (rows.length === 0) return null;
            const total = sumBySection(merged, s.key);
            const v = compare(total.current, total.previous);
            return (
              <Fragment key={s.key}>
                <TableRow key={s.key} className="bg-muted/30">
                  <TableCell className="font-semibold">{s.label}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{fmt(total.current)}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{fmt(total.previous)}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmt(v.absolute)}</TableCell>
                  <TableCell className={cn("text-right tabular-nums text-xs", v.percent !== null && (v.percent > 0 ? "text-emerald-600" : v.percent < 0 ? "text-red-600" : ""))}>
                    {v.percent === null ? "—" : `${v.percent > 0 ? "+" : ""}${v.percent.toFixed(1)}%`}
                  </TableCell>
                </TableRow>
                {rows.map((r) => {
                  const vr = compare(r.current, r.previous);
                  return (
                    <TableRow key={r.code + s.key}>
                      <TableCell className="pl-8 text-sm"><span className="font-mono text-xs text-muted-foreground mr-2">{r.code}</span>{r.name}</TableCell>
                      <TableCell className="text-right tabular-nums">{fmt(r.current)}</TableCell>
                      <TableCell className="text-right tabular-nums">{fmt(r.previous)}</TableCell>
                      <TableCell className="text-right tabular-nums text-xs">{fmt(vr.absolute)}</TableCell>
                      <TableCell className={cn("text-right tabular-nums text-xs", vr.percent !== null && (vr.percent > 0 ? "text-emerald-600" : vr.percent < 0 ? "text-red-600" : ""))}>
                        {vr.percent === null ? "—" : `${vr.percent > 0 ? "+" : ""}${vr.percent.toFixed(1)}%`}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </Fragment>
            );
          })}
          <TableRow className="border-t-2 bg-muted/60">
            <TableCell className="font-semibold">Gross Profit</TableCell>
            <TableCell className="text-right font-semibold tabular-nums">{fmt(gp.current)}</TableCell>
            <TableCell className="text-right font-semibold tabular-nums">{fmt(gp.previous)}</TableCell>
            <TableCell className="text-right tabular-nums">{fmt(gp.current - gp.previous)}</TableCell>
            <TableCell />
          </TableRow>
          <TableRow className="bg-muted/60">
            <TableCell className="font-semibold">Operating Profit</TableCell>
            <TableCell className="text-right font-semibold tabular-nums">{fmt(op.current)}</TableCell>
            <TableCell className="text-right font-semibold tabular-nums">{fmt(op.previous)}</TableCell>
            <TableCell className="text-right tabular-nums">{fmt(op.current - op.previous)}</TableCell>
            <TableCell />
          </TableRow>
          <TableRow className="bg-primary/10">
            <TableCell className="font-bold">Net Profit</TableCell>
            <TableCell className="text-right font-bold tabular-nums">{fmt(net.current)}</TableCell>
            <TableCell className="text-right font-bold tabular-nums">{fmt(net.previous)}</TableCell>
            <TableCell className="text-right tabular-nums">{fmt(net.current - net.previous)}</TableCell>
            <TableCell />
          </TableRow>
        </TableBody>
      </Table>
    </ReportPage>
  );
}
