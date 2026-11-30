import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { forecastVsActual, listForecasts, type ForecastActualRow } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { TrendLineChart } from "@/components/reports/TrendChart";
import { cn } from "@/lib/utils";
import { exportToCsv, exportToExcel, exportToPdf } from "@/lib/export";
import { Download, FileDown, FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports/forecast-vs-actual")({
  head: () => pageHead("Reports \u00b7 Forecast Vs Actual | eKhata", "Reports \u00b7 Forecast Vs Actual in eKhata: manage your business finances and daily operations."),
 component: ForecastVsActualPage });

function ForecastVsActualPage() {
  const { companyId, branchId, company } = useActiveCompany();
  const [forecastId, setForecastId] = useState<string>("");
  const currency = company?.base_currency_code ?? "USD";
  const branchArg = branchId ?? undefined;

  const listFn = useServerFn(listForecasts);
  const dataFn = useServerFn(forecastVsActual);

  const forecastsQ = useQuery({
    queryKey: ["forecasts", companyId],
    enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId! } }),
  });
  const dataQ = useQuery({
    queryKey: ["fva", companyId, forecastId, branchArg],
    enabled: !!companyId && !!forecastId,
    queryFn: () => dataFn({ data: { companyId: companyId!, forecastId, branchId: branchArg } }),
  });

  const rows = dataQ.data ?? [];
  const monthly = useMemo(() => {
    const map = new Map<string, { period_month: string; forecast: number; actual: number }>();
    for (const r of rows) {
      const key = r.period_month;
      const existing = map.get(key);
      if (existing) {
        existing.forecast += Number(r.forecast_amount);
        existing.actual += Number(r.actual_amount);
      } else {
        map.set(key, { period_month: new Date(key).toLocaleDateString(undefined, { month: "short", year: "2-digit" }), forecast: Number(r.forecast_amount), actual: Number(r.actual_amount) });
      }
    }
    return Array.from(map.values());
  }, [rows]);

  const byAccount = useMemo(() => {
    const map = new Map<string, ForecastActualRow>();
    for (const r of rows) {
      const existing = map.get(r.account_id);
      if (existing) {
        existing.forecast_amount = Number(existing.forecast_amount) + Number(r.forecast_amount);
        existing.actual_amount = Number(existing.actual_amount) + Number(r.actual_amount);
        existing.variance = existing.actual_amount - existing.forecast_amount;
        existing.variance_pct = existing.forecast_amount === 0 ? null : (existing.variance / Math.abs(existing.forecast_amount)) * 100;
      } else {
        map.set(r.account_id, { ...r });
      }
    }
    return Array.from(map.values());
  }, [rows]);

  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(n));

  const columns = [
    { header: "Code", accessor: (r: ForecastActualRow) => r.code },
    { header: "Account", accessor: (r: ForecastActualRow) => r.name },
    { header: "Forecast", accessor: (r: ForecastActualRow) => Number(r.forecast_amount) },
    { header: "Actual", accessor: (r: ForecastActualRow) => Number(r.actual_amount) },
    { header: "Variance", accessor: (r: ForecastActualRow) => Number(r.variance) },
    { header: "Var %", accessor: (r: ForecastActualRow) => r.variance_pct ?? "" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Forecast vs Actual</h1>
          <p className="text-sm text-muted-foreground">Track how posted actuals track against your scenario forecasts</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={!rows.length} onClick={() => exportToCsv("forecast-vs-actual", columns, byAccount)}><FileText className="h-4 w-4" /> CSV</Button>
          <Button variant="outline" size="sm" disabled={!rows.length} onClick={() => exportToExcel("forecast-vs-actual", columns, byAccount)}><Download className="h-4 w-4" /> Excel</Button>
          <Button variant="outline" size="sm" disabled={!rows.length} onClick={() => exportToPdf("Forecast vs Actual", columns, byAccount)}><FileDown className="h-4 w-4" /> PDF</Button>
        </div>
      </div>

      <div className="rounded-lg border bg-background p-3">
        <div className="w-[380px] max-w-full">
          <label className="text-xs text-muted-foreground">Forecast scenario</label>
          <Select value={forecastId} onValueChange={setForecastId}>
            <SelectTrigger><SelectValue placeholder="Select a forecast…" /></SelectTrigger>
            <SelectContent>
              {(forecastsQ.data ?? []).map((f: { id: string; name: string; scenario?: string | null; start_date: string; end_date: string; status: string }) => (
                <SelectItem key={f.id} value={f.id}>
                  {f.name} <span className="ml-2 text-xs text-muted-foreground">({f.scenario ?? "base"} · {f.start_date} → {f.end_date})</span>
                </SelectItem>
              ))}
              {(forecastsQ.data ?? []).length === 0 && (
                <div className="p-4 text-xs text-muted-foreground">No forecasts have been created yet.</div>
              )}
            </SelectContent>
          </Select>
        </div>
      </div>

      {forecastId && monthly.length > 0 && (
        <div className="rounded-lg border bg-background p-4">
          <div className="mb-2 text-sm font-medium">Trend comparison</div>
          <TrendLineChart
            data={monthly}
            currency={currency}
            series={[
              { key: "forecast", label: "Forecast", color: "#8b5cf6" },
              { key: "actual", label: "Actual", color: "hsl(var(--primary))" },
            ]}
          />
        </div>
      )}

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Account</TableHead>
              <TableHead className="text-right">Forecast</TableHead>
              <TableHead className="text-right">Actual</TableHead>
              <TableHead className="text-right">Variance</TableHead>
              <TableHead className="text-right">Var %</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {byAccount.map((r) => (
              <TableRow key={r.account_id}>
                <TableCell className="text-sm">
                  <span className="font-mono text-xs text-muted-foreground mr-2">{r.code}</span>{r.name}
                </TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.forecast_amount))}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.actual_amount))}</TableCell>
                <TableCell className={cn("text-right tabular-nums", Number(r.variance) > 0 ? "text-emerald-600" : Number(r.variance) < 0 ? "text-red-600" : "")}>
                  {fmt(Number(r.variance))}
                </TableCell>
                <TableCell className="text-right tabular-nums text-xs">
                  {r.variance_pct === null ? "—" : `${Number(r.variance_pct) > 0 ? "+" : ""}${Number(r.variance_pct).toFixed(1)}%`}
                </TableCell>
              </TableRow>
            ))}
            {forecastId && byAccount.length === 0 && !dataQ.isLoading && (
              <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground">No forecast lines or postings.</TableCell></TableRow>
            )}
            {!forecastId && (
              <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground">Select a forecast to compare against actuals.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
