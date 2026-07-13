import { createFileRoute, Link } from "@tanstack/react-router";
import { BarChart3, PieChart, Scale, ListTree, AlertTriangle, Bookmark, Wallet, LineChart, Clock, BookOpenCheck, Target, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports/")({ component: ReportsIndex });

const REPORTS = [
  { to: "/reports/cfo-dashboard", icon: BarChart3, label: "CFO Dashboard", desc: "Executive KPI overview, insights, top movers" },
  { to: "/reports/analytics", icon: LineChart, label: "Interactive Analytics", desc: "Trend charts, top customers/suppliers/products" },
  { to: "/reports/pnl", icon: PieChart, label: "Profit & Loss", desc: "Comparative income statement" },
  { to: "/reports/balance-sheet", icon: Scale, label: "Balance Sheet", desc: "Comparative statement of financial position" },
  { to: "/reports/trial-balance", icon: ListTree, label: "Trial Balance", desc: "All ledger accounts, debit vs credit" },
  { to: "/reports/cash-flow", icon: Wallet, label: "Cash Flow", desc: "Treasury inflow / outflow summary" },
  { to: "/reports/aging", icon: Clock, label: "Aging Analysis", desc: "AR / AP aging by partner and bucket" },
  { to: "/reports/ledger", icon: BookOpenCheck, label: "Account Ledger", desc: "Drill from account → journal → source doc" },
  { to: "/reports/budget-vs-actual", icon: Target, label: "Budget vs Actual", desc: "Variance analysis against active budgets" },
  { to: "/reports/forecast-vs-actual", icon: TrendingUp, label: "Forecast vs Actual", desc: "Scenario forecast tracking" },
  { to: "/reports/alerts", icon: AlertTriangle, label: "Executive Alerts", desc: "Automatic business alerts and configurations" },
  { to: "/reports/templates", icon: Bookmark, label: "Saved Reports", desc: "Templates, favorites, custom layouts" },
] as const;

function ReportsIndex() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Financial Reports & Analytics</h1>
        <p className="text-sm text-muted-foreground">
          Comparative reporting, executive KPIs, cash flow, and automatic business alerts — reconciled with the certified accounting ledger.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r) => (
          <Link key={r.to} to={r.to} className="group rounded-lg border bg-background p-4 transition hover:border-primary/40 hover:shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-primary/10 p-2 text-primary"><r.icon className="h-5 w-5" /></div>
              <div>
                <div className="text-sm font-medium group-hover:text-primary">{r.label}</div>
                <div className="text-xs text-muted-foreground">{r.desc}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
