// Period comparison utilities for comparative financial reports.
// Pure date math — safe on the client.

export type PeriodPreset =
  | "day"
  | "week"
  | "month"
  | "quarter"
  | "year"
  | "fiscal_year"
  | "custom";

export type PeriodRange = { from: string; to: string; label: string };

function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function startOfDay(d: Date) { const x = new Date(d); x.setHours(0,0,0,0); return x; }
function addDays(d: Date, n: number) { const x = new Date(d); x.setDate(x.getDate()+n); return x; }
function addMonths(d: Date, n: number) { const x = new Date(d); x.setMonth(x.getMonth()+n); return x; }
function addYears(d: Date, n: number) { const x = new Date(d); x.setFullYear(x.getFullYear()+n); return x; }

function startOfWeek(d: Date) {
  const x = startOfDay(d);
  const day = x.getDay(); // 0 = Sun
  const diff = (day + 6) % 7; // Monday start
  return addDays(x, -diff);
}
function startOfMonth(d: Date) { const x = startOfDay(d); x.setDate(1); return x; }
function startOfQuarter(d: Date) {
  const x = startOfMonth(d);
  const m = x.getMonth();
  x.setMonth(m - (m % 3));
  return x;
}
function startOfYear(d: Date) { const x = startOfMonth(d); x.setMonth(0); return x; }

export function currentPeriod(preset: PeriodPreset, ref = new Date(), fiscalStart?: { year: number; month: number }): PeriodRange {
  const now = startOfDay(ref);
  switch (preset) {
    case "day":     return { from: iso(now), to: iso(now), label: "Today" };
    case "week": {
      const s = startOfWeek(now);
      return { from: iso(s), to: iso(addDays(s, 6)), label: "This week" };
    }
    case "month": {
      const s = startOfMonth(now);
      return { from: iso(s), to: iso(addDays(addMonths(s, 1), -1)), label: "This month" };
    }
    case "quarter": {
      const s = startOfQuarter(now);
      return { from: iso(s), to: iso(addDays(addMonths(s, 3), -1)), label: "This quarter" };
    }
    case "year": {
      const s = startOfYear(now);
      return { from: iso(s), to: iso(addDays(addYears(s, 1), -1)), label: "This year" };
    }
    case "fiscal_year": {
      const fy = fiscalStart ?? { year: now.getFullYear(), month: 1 };
      const s = new Date(fy.year, fy.month - 1, 1);
      if (s > now) s.setFullYear(s.getFullYear() - 1);
      const e = addDays(addYears(s, 1), -1);
      return { from: iso(s), to: iso(e), label: `FY ${s.getFullYear()}` };
    }
    default:
      return { from: iso(now), to: iso(now), label: "Custom" };
  }
}

export function previousPeriod(preset: PeriodPreset, ref = new Date(), fiscalStart?: { year: number; month: number }): PeriodRange {
  const cur = currentPeriod(preset, ref, fiscalStart);
  const from = new Date(cur.from);
  const to = new Date(cur.to);
  switch (preset) {
    case "day": {
      const p = addDays(from, -1);
      return { from: iso(p), to: iso(p), label: "Yesterday" };
    }
    case "week": {
      return { from: iso(addDays(from, -7)), to: iso(addDays(to, -7)), label: "Previous week" };
    }
    case "month": {
      const s = addMonths(from, -1);
      return { from: iso(s), to: iso(addDays(addMonths(s, 1), -1)), label: "Previous month" };
    }
    case "quarter": {
      const s = addMonths(from, -3);
      return { from: iso(s), to: iso(addDays(addMonths(s, 3), -1)), label: "Previous quarter" };
    }
    case "year":
    case "fiscal_year": {
      const s = addYears(from, -1);
      const e = addYears(to, -1);
      return { from: iso(s), to: iso(e), label: `Previous ${preset === "fiscal_year" ? "FY" : "year"}` };
    }
    default:
      return cur;
  }
}

export type Variance = {
  absolute: number;
  percent: number | null;
  direction: "up" | "down" | "flat";
  growth: number | null;
};

export function compare(current: number, previous: number): Variance {
  const absolute = current - previous;
  const percent = previous === 0 ? (current === 0 ? 0 : null) : ((current - previous) / Math.abs(previous)) * 100;
  const direction: Variance["direction"] = absolute > 0.0001 ? "up" : absolute < -0.0001 ? "down" : "flat";
  return { absolute, percent, direction, growth: percent };
}

export const PERIOD_LABELS: Record<PeriodPreset, string> = {
  day: "Day",
  week: "Week",
  month: "Month",
  quarter: "Quarter",
  year: "Year",
  fiscal_year: "Fiscal Year",
  custom: "Custom",
};
