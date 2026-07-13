import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { cashFlowSummary } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { PeriodPicker, defaultPeriod, type PeriodPickerValue } from "@/components/reports/PeriodPicker";
import { compare } from "@/lib/reports/periods";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/reports/cash-flow")({ component: CashFlowPage });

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

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Cash Flow Summary</h1>
        <p className="text-sm text-muted-foreground">Treasury inflow, outflow, and net movement</p>
      </div>

      <div className="rounded-lg border bg-background p-3">
        <PeriodPicker value={period} onChange={setPeriod} />
      </div>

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
    </div>
  );
}
