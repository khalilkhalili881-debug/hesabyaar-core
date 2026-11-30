import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { cashFlowSummary } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { PeriodPicker, defaultPeriod, type PeriodPickerValue } from "@/components/reports/PeriodPicker";
import { compare } from "@/lib/reports/periods";
import { cn } from "@/lib/utils";
import { ReportPage } from "@/components/branding/ReportPage";

export const Route = createFileRoute("/_authenticated/reports/cash-flow")({
  head: () => pageHead("Reports \u00b7 Cash Flow | eKhata", "Reports \u00b7 Cash Flow in eKhata: manage your business finances and daily operations."),
 component: CashFlowPage });

function CashFlowPage() {
  const { companyId, branchId, company } = useActiveCompany();
  const [period, setPeriod] = useState<PeriodPickerValue>(() => defaultPeriod("month"));
  const currency = company?.base_currency_code ?? "USD";
  const fn = useServerFn(cashFlowSummary);
  const branchArg = branchId ?? undefined;

  const cur = useQuery({
    queryKey: ["cf", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, from: period.current.from, to: period.current.to, branchId: branchArg } }),
  });
  const prev = useQuery({
    queryKey: ["cf-prev", companyId, period.previous, branchArg],
    enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, from: period.previous.from, to: period.previous.to, branchId: branchArg } }),
  });

  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);

  const rows = useMemo(() => {
    const c = cur.data ?? { inflow: 0, outflow: 0, net: 0 };
    const p = prev.data ?? { inflow: 0, outflow: 0, net: 0 };
    return [
      { label: "Cash Inflow", current: Number(c.inflow), previous: Number(p.inflow) },
      { label: "Cash Outflow", current: Number(c.outflow), previous: Number(p.outflow) },
      { label: "Net Cash Flow", current: Number(c.net), previous: Number(p.net) },
    ];
  }, [cur.data, prev.data]);

  const buildPayload = () => ({
    title: "Cash Flow Summary",
    subtitle: `${period.current.from} → ${period.current.to}`,
    filename: "cash-flow-summary",
    meta: [
      { label: "Company", value: company?.name ?? "—" },
      { label: "Currency", value: currency },
      { label: "Period", value: `${period.current.from} → ${period.current.to}` },
      { label: "Comparative", value: `${period.previous.from} → ${period.previous.to}` },
    ],
    columns: [
      { header: "Line", key: "label" },
      { header: "Current", key: "current", align: "right" as const, format: (v: unknown) => fmt(Number(v ?? 0)) },
      { header: "Previous", key: "previous", align: "right" as const, format: (v: unknown) => fmt(Number(v ?? 0)) },
      { header: "Variance", key: "variance", align: "right" as const,
        format: (_: unknown, r: Record<string, unknown>) => fmt(Number(r.current ?? 0) - Number(r.previous ?? 0)) },
    ],
    rows: rows as unknown as Array<Record<string, unknown>>,
  });

  return (
    <ReportPage
      title="Cash Flow Summary"
      subtitle="Treasury inflow, outflow, and net movement"
      docType="cash-flow"
      exportPayload={buildPayload}
      toolbar={<PeriodPicker value={period} onChange={setPeriod} />}
      meta={[
        { label: "Currency", value: currency },
        { label: "Period", value: `${period.current.from} → ${period.current.to}` },
      ]}
    >
      <div className="grid gap-3 md:grid-cols-3">
        {rows.map((r) => {
          const v = compare(r.current, r.previous);
          return (
            <div key={r.label} className="rounded-lg border bg-background p-4">
              <div className="text-xs uppercase text-muted-foreground">{r.label}</div>
              <div className={cn("mt-1 text-2xl font-semibold tabular-nums", r.current < 0 ? "text-red-600" : "text-emerald-600")}>{fmt(r.current)}</div>
              <div className="mt-1 text-xs text-muted-foreground">
                Previous: {fmt(r.previous)}{" · "}
                <span className={cn(v.percent !== null && (v.percent > 0 ? "text-emerald-600" : v.percent < 0 ? "text-red-600" : ""))}>
                  {v.percent === null ? "—" : `${v.percent > 0 ? "+" : ""}${v.percent.toFixed(1)}%`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </ReportPage>
  );
}
