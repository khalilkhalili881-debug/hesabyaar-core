import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BarChart3, PieChart, Scale, ListTree, AlertTriangle, Bookmark, Wallet, LineChart,
  Clock, BookOpenCheck, Target, TrendingUp, Landmark, Boxes, Receipt, Percent,
  Banknote, CalendarClock, Layers,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports/")({
  head: () => pageHead("Reports | eKhata", "Reports in eKhata: manage your business finances and daily operations."),
 component: ReportsIndex });

const REPORTS = [
  { to: "/reports/cfo-dashboard", icon: BarChart3, label: "CFO Dashboard", desc: "Executive KPI overview, insights, top movers" },
  { to: "/reports/analytics", icon: LineChart, label: "Interactive Analytics", desc: "Trend charts, top customers/suppliers/products" },
  { to: "/reports/pnl", icon: PieChart, label: "Profit & Loss", desc: "Comparative income statement" },
  { to: "/reports/balance-sheet", icon: Scale, label: "Balance Sheet", desc: "Comparative statement of financial position" },
  { to: "/reports/equity-changes", icon: Layers, label: "Changes in Equity", desc: "Contributions, distributions, retained earnings" },
  { to: "/reports/trial-balance", icon: ListTree, label: "Trial Balance", desc: "All ledger accounts, debit vs credit" },
  { to: "/reports/cash-flow", icon: Wallet, label: "Cash Flow", desc: "Treasury inflow / outflow summary" },
  { to: "/reports/treasury-position", icon: Banknote, label: "Treasury Position", desc: "Per cash & bank account balances" },
  { to: "/reports/bank-reconciliation", icon: Landmark, label: "Bank Reconciliation", desc: "Treasury vs GL match per account" },
  { to: "/reports/aging", icon: Clock, label: "Aging Analysis", desc: "AR / AP aging by partner and bucket" },
  { to: "/reports/ledger", icon: BookOpenCheck, label: "Account Ledger", desc: "Drill from account → journal → source doc" },
  { to: "/reports/inventory-valuation", icon: Boxes, label: "Inventory Valuation", desc: "Qty × avg cost per warehouse/product" },
  { to: "/reports/expense-summary", icon: Receipt, label: "Expense Analysis", desc: "Expenses grouped by account" },
  { to: "/reports/tax-summary", icon: Percent, label: "Tax Summary", desc: "Output vs input tax per rate" },
  { to: "/reports/budget-vs-actual", icon: Target, label: "Budget vs Actual", desc: "Variance analysis against active budgets" },
  { to: "/reports/forecast-vs-actual", icon: TrendingUp, label: "Forecast vs Actual", desc: "Scenario forecast tracking" },
  { to: "/reports/alerts", icon: AlertTriangle, label: "Executive Alerts", desc: "Automatic business alerts and configurations" },
  { to: "/reports/schedules", icon: CalendarClock, label: "Report Schedules", desc: "Recurring runs and history (delivery pending)" },
  { to: "/reports/templates", icon: Bookmark, label: "Saved Reports", desc: "Templates, favorites, custom layouts" },
] as const;

function ReportsIndex() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Financial Reports & Analytics</h1>
        <p className="text-sm text-muted-foreground">
          Comparative reporting, executive KPIs, cash flow, inventory valuation, tax summary, and automatic business alerts — all reconciled with the certified accounting ledger.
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
