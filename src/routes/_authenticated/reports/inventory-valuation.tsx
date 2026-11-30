import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { inventoryValuation, listWarehouses } from "@/lib/reports/reports.functions";
import { useActiveCompany } from "@/lib/active-company";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { exportToExcel, exportToPdf, exportToCsv } from "@/lib/export";
import { Download, FileDown, FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports/inventory-valuation")({
  head: () => pageHead("Reports \u00b7 Inventory Valuation | eKhata", "Reports \u00b7 Inventory Valuation in eKhata: manage your business finances and daily operations."),
 component: InventoryValuationPage });

function InventoryValuationPage() {
  const { companyId, company } = useActiveCompany();
  const currency = company?.base_currency_code ?? "USD";
  const [wh, setWh] = useState<string>("all");

  const listFn = useServerFn(listWarehouses);
  const whs = useQuery({
    queryKey: ["whs", companyId],
    enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId! } }),
  });

  const fn = useServerFn(inventoryValuation);
  const q = useQuery({
    queryKey: ["invval", companyId, wh],
    enabled: !!companyId,
    queryFn: () => fn({ data: { companyId: companyId!, warehouseId: wh === "all" ? undefined : wh } }),
  });

  const rows = q.data ?? [];
  const total = rows.reduce((a, r) => a + Number(r.value), 0);
  const fmt = (n: number) => Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);

  const columns = [
    { header: "Warehouse", accessor: (r: typeof rows[number]) => r.warehouse_name },
    { header: "SKU", accessor: (r: typeof rows[number]) => r.product_sku },
    { header: "Product", accessor: (r: typeof rows[number]) => r.product_name },
    { header: "Qty on hand", accessor: (r: typeof rows[number]) => r.qty_on_hand },
    { header: "Avg cost", accessor: (r: typeof rows[number]) => r.avg_cost },
    { header: "Value", accessor: (r: typeof rows[number]) => r.value },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Inventory Valuation</h1>
          <p className="text-sm text-muted-foreground">Stock on hand × weighted-average cost — company total {fmt(total)}.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportToExcel("inventory-valuation", columns, rows)}><Download className="h-4 w-4" /> Excel</Button>
          <Button variant="outline" size="sm" onClick={() => exportToCsv("inventory-valuation", columns, rows)}><FileText className="h-4 w-4" /> CSV</Button>
          <Button variant="outline" size="sm" onClick={() => exportToPdf("Inventory Valuation", columns, rows)}><FileDown className="h-4 w-4" /> PDF</Button>
        </div>
      </div>

      <div className="rounded-lg border bg-background p-3 flex items-end gap-2">
        <div className="w-[240px]">
          <label className="text-xs text-muted-foreground">Warehouse</label>
          <Select value={wh} onValueChange={setWh}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All warehouses</SelectItem>
              {(whs.data ?? []).map((w) => (
                <SelectItem key={w.id} value={w.id}>{w.code} — {w.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Warehouse</TableHead>
            <TableHead>SKU</TableHead>
            <TableHead>Product</TableHead>
            <TableHead className="text-right">Qty on hand</TableHead>
            <TableHead className="text-right">Avg cost</TableHead>
            <TableHead className="text-right">Value</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {q.isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-6 text-sm text-muted-foreground">Loading…</TableCell></TableRow>
            ) : rows.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-6 text-sm text-muted-foreground">No stock on hand.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={`${r.warehouse_id}_${r.product_id}`}>
                <TableCell className="text-sm">{r.warehouse_name}</TableCell>
                <TableCell className="font-mono text-xs">{r.product_sku}</TableCell>
                <TableCell className="text-sm">{r.product_name}</TableCell>
                <TableCell className="text-right tabular-nums">{Number(r.qty_on_hand).toLocaleString()}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(Number(r.avg_cost))}</TableCell>
                <TableCell className="text-right font-medium tabular-nums">{fmt(Number(r.value))}</TableCell>
              </TableRow>
            ))}
            {rows.length > 0 && (
              <TableRow className="border-t-2 bg-muted/50">
                <TableCell colSpan={5} className="font-semibold text-right">Total value</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmt(total)}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
