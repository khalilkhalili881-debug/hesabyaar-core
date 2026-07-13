import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  CircleDollarSign,
  Settings,
  Building2,
  Menu,
  LogOut,
  Layers,
  ListTree,
  FileText,
  CheckSquare,
  Hash,
  Workflow,
  Database,
  Package,
  Warehouse,
  ArrowLeftRight,
  AlertTriangle,
  ClipboardList,
  Boxes,
  Barcode,
  Users,
  Tag,
  Percent,
  Ticket,
  Calculator,
  Wallet,
  Banknote,
  ArrowRightLeft,
  Coins,
  ScrollText,
  BarChart3,
  PieChart,
  Scale,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useActiveCompany } from "@/lib/active-company";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/partners", icon: Users, label: "Business Partners" },
  { to: "/master-data", icon: Database, label: "Master Data" },
  { to: "/products", icon: Package, label: "Products" },
  { to: "/pricing", icon: Tag, label: "Pricing & Tax" },
  { to: "/pricing/price-rules", icon: Percent, label: "Price Rules" },
  { to: "/pricing/promotions", icon: Ticket, label: "Promotions" },
  { to: "/pricing/evaluator", icon: Calculator, label: "Price Evaluator" },
  { to: "/trade", icon: FileText, label: "Trade" },
  { to: "/trade/quotations", icon: FileText, label: "Quotations" },
  { to: "/trade/sales-orders", icon: FileText, label: "Sales Orders" },
  { to: "/trade/delivery-notes", icon: FileText, label: "Delivery Notes" },
  { to: "/trade/sales-invoices", icon: FileText, label: "Sales Invoices" },
  { to: "/trade/sales-returns", icon: FileText, label: "Sales Returns" },
  { to: "/trade/credit-notes", icon: FileText, label: "Credit Notes" },
  { to: "/trade/purchase-requests", icon: FileText, label: "Purchase Requests" },
  { to: "/trade/purchase-orders", icon: FileText, label: "Purchase Orders" },
  { to: "/trade/goods-receipts", icon: FileText, label: "Goods Receipts" },
  { to: "/trade/purchase-invoices", icon: FileText, label: "Purchase Invoices" },
  { to: "/trade/purchase-returns", icon: FileText, label: "Purchase Returns" },
  { to: "/trade/debit-notes", icon: FileText, label: "Debit Notes" },
  { to: "/inventory", icon: Warehouse, label: "Inventory" },
  { to: "/inventory/stock", icon: Boxes, label: "Stock on Hand" },
  { to: "/inventory/transactions", icon: ArrowLeftRight, label: "Stock Movements" },
  { to: "/inventory/alerts", icon: AlertTriangle, label: "Reorder Alerts" },
  { to: "/inventory/batches", icon: Barcode, label: "Batches" },
  { to: "/inventory/serials", icon: Hash, label: "Serial Numbers" },
  { to: "/inventory/counts", icon: ClipboardList, label: "Stock Counts" },
  { to: "/inventory/settings", icon: Settings, label: "Inventory Settings" },
  { to: "/treasury", icon: Wallet, label: "Treasury" },
  { to: "/treasury/accounts", icon: Banknote, label: "Cash & Bank Accounts" },
  { to: "/treasury/receipts", icon: Coins, label: "Receipts" },
  { to: "/treasury/payments", icon: Coins, label: "Payments" },
  { to: "/treasury/transfers", icon: ArrowRightLeft, label: "Transfers" },
  { to: "/treasury/fx", icon: CircleDollarSign, label: "Currency Exchange" },
  { to: "/treasury/cheques", icon: ScrollText, label: "Cheques" },
  { to: "/treasury/sessions", icon: ClipboardList, label: "Cash Sessions" },
  { to: "/accounting/chart-of-accounts", icon: ListTree, label: "Chart of Accounts" },
  { to: "/accounting/account-types", icon: Layers, label: "Account Types" },
  { to: "/accounting/journal-entries", icon: BookOpen, label: "Journal Entries" },
  { to: "/accounting/recurring-journals", icon: Calendar, label: "Recurring Journals" },
  { to: "/accounting/approval-queue", icon: CheckSquare, label: "Approval Queue" },
  { to: "/accounting/posting-rules", icon: Workflow, label: "Posting Rules" },
  { to: "/accounting/voucher-series", icon: Hash, label: "Voucher Series" },
  { to: "/accounting/fiscal-years", icon: Calendar, label: "Fiscal Years" },
  { to: "/accounting/accounting-periods", icon: Calendar, label: "Periods" },
  { to: "/accounting/currencies", icon: CircleDollarSign, label: "Currencies" },
  { to: "/accounting/settings", icon: Settings, label: "Settings" },
  { to: "/reports", icon: BarChart3, label: "Reports & Analytics" },
  { to: "/reports/cfo-dashboard", icon: BarChart3, label: "CFO Dashboard" },
  { to: "/reports/pnl", icon: PieChart, label: "Profit & Loss" },
  { to: "/reports/balance-sheet", icon: Scale, label: "Balance Sheet" },
  { to: "/reports/trial-balance", icon: ListTree, label: "Trial Balance" },
  { to: "/reports/cash-flow", icon: Wallet, label: "Cash Flow" },
  { to: "/reports/analytics", icon: BarChart3, label: "Interactive Analytics" },
  { to: "/reports/aging", icon: AlertTriangle, label: "Aging (AR/AP)" },
  { to: "/reports/ledger", icon: ListTree, label: "Account Ledger" },
  { to: "/reports/budget-vs-actual", icon: Scale, label: "Budget vs Actual" },
  { to: "/reports/forecast-vs-actual", icon: PieChart, label: "Forecast vs Actual" },
  { to: "/reports/equity-changes", icon: Scale, label: "Changes in Equity" },
  { to: "/reports/treasury-position", icon: Wallet, label: "Treasury Position" },
  { to: "/reports/bank-reconciliation", icon: Banknote, label: "Bank Reconciliation" },
  { to: "/reports/inventory-valuation", icon: Warehouse, label: "Inventory Valuation" },
  { to: "/reports/expense-summary", icon: PieChart, label: "Expense Analysis" },
  { to: "/reports/tax-summary", icon: Percent, label: "Tax Summary" },
  { to: "/reports/alerts", icon: AlertTriangle, label: "Executive Alerts" },
  { to: "/reports/schedules", icon: Calendar, label: "Report Schedules" },
  { to: "/reports/templates", icon: FileText, label: "Saved Reports" },
] as const;



function SidebarContent({ onNav }: { onNav?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground text-sm font-bold">
          HY
        </div>
        <div className="text-base font-semibold">HesabYaar</div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {NAV.map((item) => {
          const target = item.to;
          const active = pathname === target || pathname.startsWith(target + "/");
          return (
            <Link
              key={item.to}
              to={target}
              onClick={onNav}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { companies, branches, companyId, branchId, setCompanyId, setBranchId, hasNoCompanies } =
    useActiveCompany();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  if (hasNoCompanies) {
    return <OnboardingGate>{children}</OnboardingGate>;
  }

  return (
    <div className="flex min-h-screen w-full bg-muted/30">
      <aside className="hidden w-64 border-r bg-background lg:block">
        <SidebarContent />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background px-3 lg:px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SidebarContent onNav={() => setOpen(false)} />
            </SheetContent>
          </Sheet>

          <div className="flex flex-1 items-center gap-2 overflow-hidden">
            <Building2 className="hidden h-4 w-4 text-muted-foreground sm:block" />
            <Select value={companyId ?? undefined} onValueChange={setCompanyId}>
              <SelectTrigger className="h-9 w-[160px] sm:w-[200px]">
                <SelectValue placeholder="Company" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((c) => (
                  <SelectItem key={c.company_id} value={c.company_id}>
                    {c.companies?.name ?? "Untitled"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={branchId ?? undefined} onValueChange={setBranchId}>
              <SelectTrigger className="h-9 w-[140px] sm:w-[180px]">
                <SelectValue placeholder="Branch" />
              </SelectTrigger>
              <SelectContent>
                {branches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sign out</span>
          </Button>
        </header>
        <main className="flex-1 p-3 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

function OnboardingGate({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname === "/onboarding") return <div className="min-h-screen bg-muted/30">{children}</div>;
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md rounded-lg border bg-background p-6 text-center shadow-sm">
        <BookOpen className="mx-auto mb-3 h-10 w-10 text-primary" />
        <h2 className="text-lg font-semibold">Welcome to HesabYaar</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Let's set up your first company to get started.
        </p>
        <Link
          to="/onboarding"
          className="mt-4 inline-flex h-10 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Create company
        </Link>
      </div>
    </div>
  );
}
