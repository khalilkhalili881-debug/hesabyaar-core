import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Banknote,
  ChartNoAxesCombined,
  CircleDollarSign,
  FilePlus2,
  Landmark,
  ReceiptText,
  Scale,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { canWriteAccounting, useActiveCompany } from "@/lib/active-company";
import { getAccountBalances } from "@/lib/treasury/treasury.functions";
import { kpiSnapshot, topN } from "@/lib/reports/reports.functions";
import { defaultPeriod } from "@/components/reports/PeriodPicker";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Financial Overview | eKhata ERP" },
      {
        name: "description",
        content:
          "A clear view of revenue, expenses, cash, working capital, and profitability for faster business decisions.",
      },
      { property: "og:title", content: "Financial Overview | eKhata ERP" },
      {
        property: "og:description",
        content: "Your five core financial pillars in one simple business dashboard.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

type Role = "owner" | "admin" | "accountant" | "manager" | "viewer" | null;
type TreasuryBalance = {
  id: string;
  name: string;
  account_type: string;
  balance: number;
  is_active: boolean;
};

function Dashboard() {
  const { company, role, companyId, branchId, isLoading, hasNoCompanies } = useActiveCompany();

  if (isLoading) return <DashboardSkeleton />;

  if (hasNoCompanies) {
    return (
      <div className="p-4 sm:p-6">
        <Card className="mx-auto max-w-lg">
          <CardHeader>
            <CardTitle>Welcome to eKhata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>Create your business workspace to see your financial overview.</p>
            <Button asChild>
              <Link to="/onboarding">
                Set up my business <ArrowRight />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!companyId) {
    return <div className="p-6 text-sm text-muted-foreground">Select a company to continue.</div>;
  }

  return (
    <FinancialOverview
      companyId={companyId}
      branchId={branchId}
      company={company}
      role={role}
    />
  );
}

function FinancialOverview({
  companyId,
  branchId,
  company,
  role,
}: {
  companyId: string;
  branchId: string | null;
  company: { name: string; base_currency_code: string } | null;
  role: Role;
}) {
  const period = useMemo(() => defaultPeriod("month"), []);
  const currency = company?.base_currency_code ?? "USD";
  const branch = branchId ?? undefined;

  const kpi = useQuery({
    queryKey: ["dashboard-financial-overview", companyId, period.current.from, period.current.to, branch],
    queryFn: () =>
      kpiSnapshot({
        data: {
          companyId,
          from: period.current.from,
          to: period.current.to,
          branchId: branch,
        },
      }),
  });

  const balances = useQuery({
    queryKey: ["dashboard-account-balances", companyId],
    queryFn: () => getAccountBalances({ data: { companyId } }),
  });

  const topCustomers = useQuery({
    queryKey: ["dashboard-top-customers", companyId, period.current.from, period.current.to, branch],
    queryFn: () =>
      topN({
        data: {
          companyId,
          entity: "customer",
          from: period.current.from,
          to: period.current.to,
          branchId: branch,
          limit: 3,
        },
      }),
  });

  const snapshot = kpi.data;
  const accounts = ((balances.data ?? []) as TreasuryBalance[]).filter((account) => account.is_active);
  const cash = sumAccounts(accounts, "cash");
  const bank = sumAccounts(accounts, "bank");
  const totalIncome = snapshot ? Number(snapshot.revenue) + Number(snapshot.other_income) : undefined;
  const totalCosts = snapshot
    ? Number(snapshot.cogs) + Number(snapshot.operating_expenses) + Number(snapshot.other_expenses)
    : undefined;
  const money = (value: number | undefined) => formatMoney(value, currency);
  const retry = () => {
    void kpi.refetch();
    void balances.refetch();
    void topCustomers.refetch();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 py-2 sm:py-4">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{company?.name ?? "Your business"}</p>
          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Financial overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your business at a glance · {period.current.label} · {currency}
          </p>
        </div>
        {role !== "viewer" && (
          <div className="flex flex-col gap-2 min-[420px]:flex-row">
            <Button asChild size="lg">
              <Link to="/trade/sales-invoices/new">
                <FilePlus2 /> New invoice
              </Link>
            </Button>
            {canWriteAccounting(role) && (
              <Button asChild size="lg" variant="outline">
                <Link to="/treasury/payments/new">
                  <ReceiptText /> Record expense
                </Link>
              </Button>
            )}
          </div>
        )}
      </header>

      {(kpi.isError || balances.isError || topCustomers.isError) && (
        <div className="flex flex-col gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>Some latest figures could not be loaded. Your saved data is unaffected.</p>
          <Button variant="outline" size="sm" onClick={retry}>Try again</Button>
        </div>
      )}

      <main className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <PillarCard
          number="01"
          title="Revenue & income"
          description="What your business earned this month"
          icon={TrendingUp}
          tone="success"
          action={{ label: "View sales invoices", to: "/trade/sales-invoices" }}
        >
          <PrimaryMetric value={money(totalIncome)} loading={kpi.isLoading} valueClassName="text-success" />
          <div className="space-y-2">
            <MetricRow label="Sales revenue" value={money(snapshot?.revenue)} loading={kpi.isLoading} />
            <MetricRow label="Other income" value={money(snapshot?.other_income)} loading={kpi.isLoading} />
          </div>
          <div className="border-t pt-3">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Top earners</p>
            {topCustomers.isLoading ? (
              <ListSkeleton />
            ) : topCustomers.data?.length ? (
              <div className="space-y-2">
                {topCustomers.data.map((customer) => (
                  <MetricRow
                    key={customer.id}
                    label={customer.label}
                    value={money(Number(customer.amount))}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No customer sales recorded this month.</p>
            )}
          </div>
        </PillarCard>

        <PillarCard
          number="02"
          title="Costs & expenses"
          description="What it cost to run your business"
          icon={CircleDollarSign}
          tone="destructive"
          action={{ label: "Review expenses", to: "/reports/expense-summary" }}
        >
          <PrimaryMetric value={money(totalCosts)} loading={kpi.isLoading} valueClassName="text-destructive" />
          <div className="space-y-2">
            <MetricRow label="Cost of goods sold" value={money(snapshot?.cogs)} loading={kpi.isLoading} />
            <MetricRow label="Operating expenses" value={money(snapshot?.operating_expenses)} loading={kpi.isLoading} />
            <MetricRow label="Other expenses" value={money(snapshot?.other_expenses)} loading={kpi.isLoading} />
          </div>
          <p className="border-t pt-4 text-sm text-muted-foreground">
            Review operating expenses regularly to protect your margin.
          </p>
        </PillarCard>

        <PillarCard
          number="03"
          title="Cash & bank balances"
          description="Money available right now"
          icon={Landmark}
          tone="success"
          action={{ label: "View cash accounts", to: "/treasury/accounts" }}
        >
          <PrimaryMetric
            value={money(balances.data ? cash + bank : undefined)}
            loading={balances.isLoading}
            valueClassName={cash + bank < 0 ? "text-destructive" : "text-success"}
          />
          <div className="space-y-2">
            <MetricRow label="Cash on hand" value={money(balances.data ? cash : undefined)} loading={balances.isLoading} icon={Wallet} />
            <MetricRow label="Bank accounts" value={money(balances.data ? bank : undefined)} loading={balances.isLoading} icon={Banknote} />
          </div>
          <p className="border-t pt-4 text-sm text-muted-foreground">
            {balances.data ? `${accounts.length} active cash and bank ${accounts.length === 1 ? "account" : "accounts"}.` : "Current account balances will appear here."}
          </p>
        </PillarCard>

        <PillarCard
          number="04"
          title="Working capital"
          description="What you need to collect and pay"
          icon={Scale}
          tone="primary"
          action={{ label: "View aging report", to: "/reports/aging" }}
        >
          <PrimaryMetric value={money(snapshot?.working_capital)} loading={kpi.isLoading} />
          <div className="space-y-2">
            <MetricRow label="Receivables to collect" value={money(snapshot?.accounts_receivable)} loading={kpi.isLoading} valueClassName="text-success" />
            <MetricRow label="Payables due" value={money(snapshot?.accounts_payable)} loading={kpi.isLoading} valueClassName="text-destructive" />
          </div>
          <p className="border-t pt-4 text-sm text-muted-foreground">
            Collect outstanding invoices and plan upcoming supplier payments.
          </p>
        </PillarCard>

        <PillarCard
          number="05"
          title="Profitability & reports"
          description="What remains after all business costs"
          icon={ChartNoAxesCombined}
          tone="success"
          className="md:col-span-2 xl:col-span-2"
        >
          <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(260px,1.2fr)] sm:items-end">
            <div>
              <p className="text-sm text-muted-foreground">Net profit this month</p>
              <PrimaryMetric
                value={money(snapshot?.net_profit)}
                loading={kpi.isLoading}
                valueClassName={snapshot && Number(snapshot.net_profit) < 0 ? "text-destructive" : "text-success"}
              />
              <div className="mt-3 space-y-2">
                <MetricRow label="Net margin" value={snapshot ? `${Number(snapshot.net_margin_pct).toFixed(1)}%` : undefined} loading={kpi.isLoading} />
                <MetricRow label="Gross profit" value={money(snapshot?.gross_profit)} loading={kpi.isLoading} />
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Open a financial report</p>
              <div className="grid gap-2 min-[420px]:grid-cols-3 sm:grid-cols-1">
                <ReportLink to="/reports/pnl" label="Profit & Loss" />
                <ReportLink to="/reports/balance-sheet" label="Balance Sheet" />
                <ReportLink to="/reports/cash-flow" label="Cash Flow" />
              </div>
            </div>
          </div>
        </PillarCard>
      </main>
    </div>
  );
}

function PillarCard({
  number,
  title,
  description,
  icon: Icon,
  tone,
  action,
  className,
  children,
}: {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
  tone: "primary" | "success" | "destructive";
  action?: { label: string; to: string };
  className?: string;
  children: React.ReactNode;
}) {
  const tones = {
    primary: "bg-muted text-foreground",
    success: "bg-success/10 text-success",
    destructive: "bg-destructive/10 text-destructive",
  };

  return (
    <Card className={cn("flex min-w-0 flex-col", className)}>
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-medium tracking-widest text-muted-foreground">{number}</p>
            <CardTitle className="text-lg">{title}</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </div>
          <div className={cn("rounded-lg p-2.5", tones[tone])}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        <div className="flex-1 space-y-4">{children}</div>
        {action && (
          <Button asChild variant="ghost" size="sm" className="-ml-3 w-fit">
            <Link to={action.to}>
              {action.label} <ArrowRight />
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function PrimaryMetric({
  value,
  loading,
  valueClassName,
}: {
  value: string;
  loading: boolean;
  valueClassName?: string;
}) {
  if (loading) return <Skeleton className="h-10 w-44" />;
  return <p className={cn("break-words text-3xl font-semibold leading-tight tabular-nums", valueClassName)}>{value}</p>;
}

function MetricRow({
  label,
  value,
  loading = false,
  icon: Icon,
  valueClassName,
}: {
  label: string;
  value: string | undefined;
  loading?: boolean;
  icon?: LucideIcon;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
        {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
        <span className="truncate">{label}</span>
      </span>
      {loading ? (
        <Skeleton className="h-4 w-20 shrink-0" />
      ) : (
        <span className={cn("shrink-0 font-semibold tabular-nums", valueClassName)}>{value ?? "—"}</span>
      )}
    </div>
  );
}

function ReportLink({ to, label }: { to: string; label: string }) {
  return (
    <Button asChild variant="outline" className="h-auto min-h-11 whitespace-normal px-3 py-2 text-center">
      <Link to={to}>{label}<ArrowRight /></Link>
    </Button>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex justify-between gap-3">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="hidden h-10 w-64 sm:block" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className={cn("h-80", index === 4 && "md:col-span-2 xl:col-span-2")} />
        ))}
      </div>
    </div>
  );
}

function sumAccounts(accounts: TreasuryBalance[], type: "cash" | "bank") {
  return accounts
    .filter((account) => account.account_type === type)
    .reduce((total, account) => total + Number(account.balance || 0), 0);
}

function formatMoney(value: number | undefined, currency: string) {
  if (value === undefined || !Number.isFinite(Number(value))) return "—";
  return Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value));
}
