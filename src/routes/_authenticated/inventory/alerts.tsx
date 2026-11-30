import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useActiveCompany } from "@/lib/active-company";
import { listAlerts, recomputeAlerts, setAlertStatus } from "@/lib/inventory/stock.functions";

export const Route = createFileRoute("/_authenticated/inventory/alerts")({
  head: () => pageHead("Inventory \u00b7 Alerts | eKhata", "Inventory \u00b7 Alerts in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId } = useActiveCompany();
  const listFn = useServerFn(listAlerts);
  const recFn = useServerFn(recomputeAlerts);
  const setFn = useServerFn(setAlertStatus);

  const { data = [], refetch } = useQuery({
    queryKey: ["alerts", companyId], enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId!, status: "open" } }),
  });

  const rec = useMutation({
    mutationFn: () => recFn({ data: { companyId: companyId! } }),
    onSuccess: (r) => { toast.success(`${r.generated} alerts generated`); refetch(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const setStatus = useMutation({
    mutationFn: (v: { id: string; status: "acknowledged" | "resolved" }) => setFn({ data: { companyId: companyId!, ...v } }),
    onSuccess: () => refetch(),
  });

  const rows = data as Array<{ id: string; alert_type: string; current_qty: number; threshold: number; message: string; products: { name: string; sku: string | null } | null; warehouses: { name: string } | null; created_at: string }>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Reorder Alerts</h1>
          <p className="text-sm text-muted-foreground">Products at or below minimum stock.</p>
        </div>
        <Button variant="outline" onClick={() => rec.mutate()} disabled={rec.isPending}>Recompute</Button>
      </div>

      <Card><CardContent className="pt-4">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Type</TableHead><TableHead>Product</TableHead><TableHead>Warehouse</TableHead>
            <TableHead className="text-right">On Hand</TableHead><TableHead className="text-right">Threshold</TableHead>
            <TableHead>When</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="py-6 text-center text-muted-foreground">No open alerts.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell><Badge variant={r.alert_type === "out_of_stock" ? "destructive" : "outline"}>{r.alert_type.replace("_", " ")}</Badge></TableCell>
                <TableCell><div className="font-medium">{r.products?.name}</div><div className="text-xs text-muted-foreground">{r.products?.sku}</div></TableCell>
                <TableCell>{r.warehouses?.name ?? "All"}</TableCell>
                <TableCell className="text-right">{Number(r.current_qty ?? 0)}</TableCell>
                <TableCell className="text-right">{Number(r.threshold ?? 0)}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="ghost" onClick={() => setStatus.mutate({ id: r.id, status: "acknowledged" })}>Ack</Button>
                  <Button size="sm" variant="ghost" onClick={() => setStatus.mutate({ id: r.id, status: "resolved" })}>Resolve</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>
    </div>
  );
}
