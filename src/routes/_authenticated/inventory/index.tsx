import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useActiveCompany } from "@/lib/active-company";
import { inventoryDashboard, recomputeAlerts } from "@/lib/inventory/stock.functions";
import { fmtNumber } from "@/lib/inventory/hooks";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { Boxes, ArrowLeftRight, AlertTriangle, Warehouse, Package, DollarSign } from "lucide-react";

export const Route = createFileRoute("/_authenticated/inventory/")({
  head: () => pageHead("Inventory | eKhata", "Inventory in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId, company } = useActiveCompany();
  const dashFn = useServerFn(inventoryDashboard);
  const recFn = useServerFn(recomputeAlerts);
  const { data, refetch } = useQuery({
    queryKey: ["inv-dashboard", companyId], enabled: !!companyId,
    queryFn: () => dashFn({ data: { companyId: companyId! } }),
  });

  const rec = useMutation({
    mutationFn: () => recFn({ data: { companyId: companyId! } }),
    onSuccess: (r) => { toast.success(`${r.generated} alerts generated`); refetch(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const cards = [
    { label: "Inventory Value", value: fmtNumber(data?.totalValue ?? 0) + " " + (company?.base_currency_code ?? ""), icon: DollarSign },
    { label: "Total Quantity", value: fmtNumber(data?.totalQty ?? 0, 0), icon: Boxes },
    { label: "Reserved", value: fmtNumber(data?.reserved ?? 0, 0), icon: Warehouse },
    { label: "Products Tracked", value: String(data?.distinctProducts ?? 0), icon: Package },
    { label: "Stock Movements", value: String(data?.transactions ?? 0), icon: ArrowLeftRight },
    { label: "Open Alerts", value: String(data?.openAlerts ?? 0), icon: AlertTriangle },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Inventory Dashboard</h1>
          <p className="text-sm text-muted-foreground">Live stock value, quantities and alerts across all warehouses.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => rec.mutate()} disabled={rec.isPending}>Recompute Alerts</Button>
          <Link to="/inventory/transactions/new"><Button>New Movement</Button></Link>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardHeader className="pb-2"><CardTitle className="flex items-center justify-between text-xs font-medium text-muted-foreground"><span>{c.label}</span><c.icon className="h-4 w-4" /></CardTitle></CardHeader>
            <CardContent className="text-lg font-semibold">{c.value}</CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { to: "/inventory/stock", label: "Stock on Hand" },
          { to: "/inventory/transactions", label: "Stock Movements" },
          { to: "/inventory/alerts", label: "Reorder Alerts" },
          { to: "/inventory/counts", label: "Stock Counts" },
        ].map((l) => (
          <Link key={l.to} to={l.to} className="rounded-md border bg-background p-4 text-sm font-medium hover:bg-accent">{l.label} →</Link>
        ))}
      </div>
    </div>
  );
}
