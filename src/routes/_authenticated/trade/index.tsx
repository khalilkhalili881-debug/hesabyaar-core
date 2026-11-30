import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useActiveCompany } from "@/lib/active-company";
import { tradeDashboard } from "@/lib/trade/trade.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TRADE_DOCS, TRADE_DOC_TYPES } from "@/lib/trade/config";

export const Route = createFileRoute("/_authenticated/trade/")({
  head: () => pageHead("Sales & Purchasing | eKhata", "Sales & Purchasing in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId } = useActiveCompany();
  const sales = useQuery({
    queryKey: ["trade-dash", "sales", companyId],
    enabled: !!companyId,
    queryFn: () => tradeDashboard({ data: { companyId: companyId!, side: "sales" } }),
  });
  const purch = useQuery({
    queryKey: ["trade-dash", "purchase", companyId],
    enabled: !!companyId,
    queryFn: () => tradeDashboard({ data: { companyId: companyId!, side: "purchase" } }),
  });

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-semibold">Trade Management</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Sales</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 text-sm">
            <Stat label="Invoices" value={sales.data?.invoiceCount ?? 0} />
            <Stat label="Invoiced total" value={fmt(sales.data?.invoiceTotal)} />
            <Stat label="Outstanding" value={fmt(sales.data?.outstanding)} />
            <Stat label="Open orders" value={sales.data?.openOrders ?? 0} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Purchases</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 text-sm">
            <Stat label="Invoices" value={purch.data?.invoiceCount ?? 0} />
            <Stat label="Invoiced total" value={fmt(purch.data?.invoiceTotal)} />
            <Stat label="Outstanding" value={fmt(purch.data?.outstanding)} />
            <Stat label="Open orders" value={purch.data?.openOrders ?? 0} />
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Documents</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {TRADE_DOC_TYPES.map((t) => (
            <Link key={t} to={TRADE_DOCS[t].route as string}
              className="rounded-md border p-3 hover:bg-accent">
              <div className="text-sm font-medium">{TRADE_DOCS[t].plural}</div>
              <div className="text-xs text-muted-foreground">{TRADE_DOCS[t].side === "sales" ? "Sales" : "Purchases"}</div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-lg font-semibold tabular-nums">{value}</div>
    </div>
  );
}
function fmt(n: number | undefined) {
  return (n ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 });
}
