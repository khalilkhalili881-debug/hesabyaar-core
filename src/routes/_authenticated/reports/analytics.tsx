import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { monthlyTrend, topN } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { PeriodPicker, defaultPeriod, type PeriodPickerValue } from "@/components/reports/PeriodPicker";
import { TrendLineChart, TrendBarChart } from "@/components/reports/TrendChart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { exportToCsv, exportToExcel, exportToPdf } from "@/lib/export";
import { Download, FileDown, FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports/analytics")({
  head: () => pageHead("Reports \u00b7 Analytics | eKhata", "Reports \u00b7 Analytics in eKhata: manage your business finances and daily operations."),
 component: AnalyticsPage });

function AnalyticsPage() {
  const { companyId, branchId, company } = useActiveCompany();
  const [period, setPeriod] = useState<PeriodPickerValue>(() => defaultPeriod("year"));
  const currency = company?.base_currency_code ?? "USD";
  const branchArg = branchId ?? undefined;
  const trendFn = useServerFn(monthlyTrend);
  const topFn = useServerFn(topN);

  const trend = useQuery({
    queryKey: ["trend", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => trendFn({ data: { companyId: companyId!, from: period.current.from, to: period.current.to, branchId: branchArg } }),
  });

  const rows = useMemo(
    () => (trend.data ?? []).map((r) => ({
      ...r,
      period_month: new Date(r.period_month).toLocaleDateString(undefined, { month: "short", year: "2-digit" }),
      gross_profit: Number(r.revenue) - Number(r.cogs),
    })),
    [trend.data],
  );

  const topCustomers = useQuery({
    queryKey: ["top-customer", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => topFn({ data: { companyId: companyId!, entity: "customer", from: period.current.from, to: period.current.to, branchId: branchArg, limit: 10 } }),
  });
  const topSuppliers = useQuery({
    queryKey: ["top-supplier", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => topFn({ data: { companyId: companyId!, entity: "supplier", from: period.current.from, to: period.current.to, branchId: branchArg, limit: 10 } }),
  });
  const topProducts = useQuery({
    queryKey: ["top-product", companyId, period.current, branchArg],
    enabled: !!companyId,
    queryFn: () => topFn({ data: { companyId: companyId!, entity: "product", from: period.current.from, to: period.current.to, branchId: branchArg, limit: 10 } }),
  });

  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);
  const trendCols = [
    { header: "Period", accessor: (r: (typeof rows)[number]) => r.period_month },
    { header: "Revenue", accessor: (r: (typeof rows)[number]) => Number(r.revenue) },
    { header: "COGS", accessor: (r: (typeof rows)[number]) => Number(r.cogs) },
    { header: "Gross Profit", accessor: (r: (typeof rows)[number]) => r.gross_profit },
    { header: "OpEx", accessor: (r: (typeof rows)[number]) => Number(r.opex) },
    { header: "Net Profit", accessor: (r: (typeof rows)[number]) => Number(r.net_profit) },
    { header: "Cash In", accessor: (r: (typeof rows)[number]) => Number(r.cash_in) },
    { header: "Cash Out", accessor: (r: (typeof rows)[number]) => Number(r.cash_out) },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Interactive Analytics</h1>
          <p className="text-sm text-muted-foreground">Trends, top movers, and drill-through by dimension</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportToCsv("analytics-trend", trendCols, rows)}><FileText className="h-4 w-4" /> CSV</Button>
          <Button variant="outline" size="sm" onClick={() => exportToExcel("analytics-trend", trendCols, rows)}><Download className="h-4 w-4" /> Excel</Button>
          <Button variant="outline" size="sm" onClick={() => exportToPdf("Trend Analytics", trendCols, rows)}><FileDown className="h-4 w-4" /> PDF</Button>
        </div>
      </div>

      <div className="rounded-lg border bg-background p-3">
        <PeriodPicker value={period} onChange={setPeriod} />
      </div>

      <Tabs defaultValue="profit">
        <TabsList>
          <TabsTrigger value="profit">Profit &amp; Revenue</TabsTrigger>
          <TabsTrigger value="cash">Cash Flow</TabsTrigger>
          <TabsTrigger value="expense">Cost Structure</TabsTrigger>
          <TabsTrigger value="movers">Top Movers</TabsTrigger>
        </TabsList>

        <TabsContent value="profit" className="space-y-3">
          <div className="rounded-lg border bg-background p-4">
            <div className="mb-2 text-sm font-medium">Revenue vs Net Profit</div>
            <TrendLineChart
              data={rows}
              currency={currency}
              series={[
                { key: "revenue", label: "Revenue", color: "hsl(var(--primary))" },
                { key: "gross_profit", label: "Gross Profit", color: "#10b981" },
                { key: "net_profit", label: "Net Profit", color: "#f59e0b" },
              ]}
            />
          </div>
        </TabsContent>

        <TabsContent value="cash" className="space-y-3">
          <div className="rounded-lg border bg-background p-4">
            <div className="mb-2 text-sm font-medium">Cash Inflow vs Outflow</div>
            <TrendBarChart
              data={rows}
              currency={currency}
              series={[
                { key: "cash_in", label: "Inflow", color: "#10b981" },
                { key: "cash_out", label: "Outflow", color: "#ef4444" },
              ]}
            />
          </div>
          <div className="rounded-lg border bg-background p-4">
            <div className="mb-2 text-sm font-medium">Net Cash Movement</div>
            <TrendLineChart
              data={rows}
              currency={currency}
              series={[{ key: "cash_net", label: "Net Cash", color: "hsl(var(--primary))" }]}
            />
          </div>
        </TabsContent>

        <TabsContent value="expense" className="space-y-3">
          <div className="rounded-lg border bg-background p-4">
            <div className="mb-2 text-sm font-medium">Cost of Sales vs Operating Expenses</div>
            <TrendBarChart
              data={rows}
              currency={currency}
              stacked
              series={[
                { key: "cogs", label: "COGS", color: "#f97316" },
                { key: "opex", label: "OpEx", color: "#8b5cf6" },
              ]}
            />
          </div>
        </TabsContent>

        <TabsContent value="movers" className="space-y-3">
          <div className="grid gap-3 lg:grid-cols-3">
            <TopMoverCard title="Top Customers" rows={topCustomers.data} fmt={fmt} />
            <TopMoverCard title="Top Suppliers" rows={topSuppliers.data} fmt={fmt} />
            <TopMoverCard title="Top Products" rows={topProducts.data} fmt={fmt} />
          </div>
        </TabsContent>
      </Tabs>

      <div className="rounded-lg border bg-background">
        <div className="border-b px-3 py-2 text-sm font-medium">Monthly detail (drill-through)</div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Period</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
              <TableHead className="text-right">COGS</TableHead>
              <TableHead className="text-right">Gross</TableHead>
              <TableHead className="text-right">OpEx</TableHead>
              <TableHead className="text-right">Net</TableHead>
              <TableHead className="text-right">Cash In</TableHead>
              <TableHead className="text-right">Cash Out</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.period_month}>
                <TableCell className="text-sm">{r.period_month}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.revenue))}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.cogs))}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(r.gross_profit)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.opex))}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.net_profit))}</TableCell>
                <TableCell className="text-right tabular-nums text-emerald-600">{fmt(Number(r.cash_in))}</TableCell>
                <TableCell className="text-right tabular-nums text-red-600">{fmt(Number(r.cash_out))}</TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && !trend.isLoading && (
              <TableRow><TableCell colSpan={8} className="text-center text-sm text-muted-foreground">No posted activity in this period.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="text-xs text-muted-foreground">
        Tip: use the <Link to="/reports/ledger" className="underline">Ledger drill-through</Link> to explore individual account activity.
      </div>
    </div>
  );
}

function TopMoverCard({
  title, rows, fmt,
}: { title: string; rows: Array<{ id: string; label: string; amount: number }> | undefined; fmt: (n: number) => string }) {
  return (
    <div className="rounded-lg border bg-background p-3">
      <div className="mb-2 text-sm font-medium">{title}</div>
      <div className="space-y-1">
        {(rows ?? []).map((r, i) => (
          <div key={r.id} className="flex items-center justify-between text-sm">
            <span className="truncate"><span className="mr-2 inline-block w-5 text-muted-foreground">{i + 1}.</span>{r.label}</span>
            <span className="font-medium tabular-nums">{fmt(Number(r.amount))}</span>
          </div>
        ))}
        {(!rows || rows.length === 0) && <div className="text-xs text-muted-foreground">No data.</div>}
      </div>
    </div>
  );
}
