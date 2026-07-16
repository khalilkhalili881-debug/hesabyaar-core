import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend, BarChart, Bar } from "recharts";

export type TrendSeries = { key: string; label: string; color: string };
export type TrendPoint = Record<string, string | number>;

export function TrendLineChart({
  data, series, xKey = "period_month", height = 260, currency,
}: {
  data: TrendPoint[];
  series: TrendSeries[];
  xKey?: string;
  height?: number;
  currency?: string;
}) {
  const fmt = (n: number) =>
    currency ? Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(n) : Intl.NumberFormat().format(n);
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => Intl.NumberFormat(undefined, { notation: "compact" }).format(Number(v))} />
          <Tooltip formatter={((v: unknown) => fmt(Number(v))) as never} />

          <Legend wrapperStyle={{ fontSize: 12 }} />
          {series.map((s) => (
            <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2} dot={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TrendBarChart({
  data, series, xKey = "period_month", height = 260, currency, stacked = false,
}: {
  data: TrendPoint[];
  series: TrendSeries[];
  xKey?: string;
  height?: number;
  currency?: string;
  stacked?: boolean;
}) {
  const fmt = (n: number) =>
    currency ? Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(n) : Intl.NumberFormat().format(n);
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => Intl.NumberFormat(undefined, { notation: "compact" }).format(Number(v))} />
          <Tooltip formatter={((v: unknown) => fmt(Number(v))) as never} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {series.map((s) => (
            <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} stackId={stacked ? "s" : undefined} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
