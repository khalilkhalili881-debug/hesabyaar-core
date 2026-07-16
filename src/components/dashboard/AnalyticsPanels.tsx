/**
 * Executive Analytics Panel — recharts-powered widgets for the dashboard.
 * Every chart is responsive, has loading/empty/error states, and reuses
 * the shared branding accent colors.
 */
import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Info } from "lucide-react";
import { useBranding } from "@/lib/branding/hooks";
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area,
} from "recharts";

type Point = Record<string, string | number>;

// ---------- generic wrapper handling loading/empty/error ----------
export function ChartCard({
  title, description, isLoading, error, empty, height = 260, children, actions,
}: {
  title: string;
  description?: string;
  isLoading?: boolean;
  error?: unknown;
  empty?: boolean;
  height?: number;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
        <div className="min-w-0">
          <CardTitle className="text-sm font-semibold">{title}</CardTitle>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        {actions}
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <Skeleton className="w-full" style={{ height }} />
        ) : error ? (
          <div className="flex items-center gap-2 text-xs text-destructive">
            <AlertCircle className="h-4 w-4" /> Failed to load
          </div>
        ) : empty ? (
          <div className="flex flex-col items-center justify-center gap-1 py-8 text-xs text-muted-foreground" style={{ minHeight: height }}>
            <Info className="h-4 w-4" /> No data yet
          </div>
        ) : (
          <div style={{ width: "100%", height }}>{children}</div>
        )}
      </CardContent>
    </Card>
  );
}

// ---------- Revenue / Expense / Profit trend ----------
export function RevenueExpenseTrend({ data, height }: { data: Point[]; height?: number }) {
  const brand = useBranding();
  return (
    <ChartCard title="Revenue vs Expenses" description="Last 6 months" isLoading={false} empty={data.length === 0} height={height ?? 280}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={brand.accentColor} stopOpacity={0.5} />
              <stop offset="95%" stopColor={brand.accentColor} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="exp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis dataKey="period" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={compactFmt} />
          <Tooltip formatter={((v: unknown) => Number(v).toLocaleString()) as never} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area type="monotone" dataKey="revenue" name="Revenue" stroke={brand.accentColor} fill="url(#rev)" strokeWidth={2} />
          <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" fill="url(#exp)" strokeWidth={2} />
          <Line type="monotone" dataKey="profit" name="Profit" stroke={brand.primaryColor} strokeWidth={2} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// ---------- Cash flow ----------
export function CashFlowChart({ data, height }: { data: Point[]; height?: number }) {
  const brand = useBranding();
  return (
    <ChartCard title="Cash Flow" description="Inflow vs outflow" empty={data.length === 0} height={height ?? 240}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis dataKey="period" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={compactFmt} />
          <Tooltip formatter={((v: unknown) => Number(v).toLocaleString()) as never} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="inflow" name="Inflow" fill={brand.accentColor} radius={[4, 4, 0, 0]} />
          <Bar dataKey="outflow" name="Outflow" fill="#f97316" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// ---------- Composition (donut) ----------
export function CompositionDonut({
  title, slices, height,
}: {
  title: string;
  slices: Array<{ name: string; value: number }>;
  height?: number;
}) {
  const brand = useBranding();
  const palette = useMemo(
    () => [brand.primaryColor, brand.accentColor, "#0ea5e9", "#22c55e", "#f97316", "#a855f7", "#ec4899"],
    [brand.primaryColor, brand.accentColor],
  );
  const total = slices.reduce((s, x) => s + x.value, 0);
  return (
    <ChartCard title={title} description={`Total ${total.toLocaleString()}`} empty={total === 0} height={height ?? 240}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={slices} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
            {slices.map((_, i) => (
              <Cell key={i} fill={palette[i % palette.length]} />
            ))}
          </Pie>
          <Tooltip formatter={((v: unknown) => Number(v).toLocaleString()) as never} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// ---------- Aging bar (AR/AP) ----------
export function AgingChart({
  title, data, height,
}: {
  title: string;
  data: Array<{ bucket: string; amount: number }>;
  height?: number;
}) {
  const brand = useBranding();
  return (
    <ChartCard title={title} description="Outstanding by age bucket" empty={data.length === 0} height={height ?? 220}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis dataKey="bucket" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={compactFmt} />
          <Tooltip formatter={((v: unknown) => Number(v).toLocaleString()) as never} />
          <Bar dataKey="amount" name={title} fill={brand.accentColor} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

function compactFmt(v: unknown): string {
  return Intl.NumberFormat(undefined, { notation: "compact" }).format(Number(v));
}
