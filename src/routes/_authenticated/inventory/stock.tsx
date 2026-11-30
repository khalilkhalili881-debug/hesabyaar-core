import { pageHead } from "@/lib/branding/page-head";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useActiveCompany } from "@/lib/active-company";
import { listBalances } from "@/lib/inventory/stock.functions";
import { useWarehouses, fmtNumber } from "@/lib/inventory/hooks";
import { exportToExcel } from "@/lib/export";

export const Route = createFileRoute("/_authenticated/inventory/stock")({
  head: () => pageHead("Inventory \u00b7 Stock | eKhata", "Inventory \u00b7 Stock in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId } = useActiveCompany();
  const warehouses = useWarehouses(companyId);
  const listFn = useServerFn(listBalances);
  const [warehouseId, setWarehouseId] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 50;

  const { data, isLoading } = useQuery({
    queryKey: ["balances", companyId, warehouseId, search, lowOnly, page],
    enabled: !!companyId,
    queryFn: () => listFn({ data: {
      companyId: companyId!,
      warehouseId: warehouseId === "all" ? null : warehouseId,
      search, lowStockOnly: lowOnly, page, pageSize,
    } }),
  });

  const rows = (data?.rows ?? []) as Array<{
    id: string; qty_on_hand: number; qty_reserved: number; avg_cost: number; warehouses: { name: string } | null;
    products: { id: string; name: string; sku: string | null; min_stock: number | null } | null;
  }>;

  function doExport() {
    exportToExcel("stock-on-hand",
      [
        { header: "Product", accessor: (r) => r.products?.name ?? "" },
        { header: "SKU", accessor: (r) => r.products?.sku ?? "" },
        { header: "Warehouse", accessor: (r) => r.warehouses?.name ?? "" },
        { header: "On Hand", accessor: (r) => Number(r.qty_on_hand) },
        { header: "Reserved", accessor: (r) => Number(r.qty_reserved) },
        { header: "Available", accessor: (r) => Number(r.qty_on_hand) - Number(r.qty_reserved) },
        { header: "Avg Cost", accessor: (r) => Number(r.avg_cost) },
        { header: "Value", accessor: (r) => Number(r.qty_on_hand) * Number(r.avg_cost) },
      ],
      rows);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Stock on Hand</h1>
          <p className="text-sm text-muted-foreground">Real-time balances across warehouses.</p>
        </div>
        <Button variant="outline" onClick={doExport}>Export Excel</Button>
      </div>

      <Card>
        <CardContent className="space-y-3 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <Input placeholder="Search product..." value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} className="max-w-xs" />
            <Select value={warehouseId} onValueChange={(v) => { setPage(1); setWarehouseId(v); }}>
              <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All warehouses</SelectItem>
                {(warehouses.data ?? []).map((w) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={lowOnly} onCheckedChange={(v) => { setPage(1); setLowOnly(v === true); }} /> Low stock only
            </label>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead><TableHead>SKU</TableHead><TableHead>Warehouse</TableHead>
                <TableHead className="text-right">On Hand</TableHead>
                <TableHead className="text-right">Reserved</TableHead>
                <TableHead className="text-right">Available</TableHead>
                <TableHead className="text-right">Avg Cost</TableHead>
                <TableHead className="text-right">Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={8} className="py-6 text-center text-muted-foreground">Loading...</TableCell></TableRow>
              ) : rows.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="py-6 text-center text-muted-foreground">No stock records.</TableCell></TableRow>
              ) : rows.map((r) => {
                const onhand = Number(r.qty_on_hand);
                const min = Number(r.products?.min_stock ?? 0);
                const low = min > 0 && onhand <= min;
                return (
                  <TableRow key={r.id}>
                    <TableCell className={low ? "font-medium text-amber-600" : "font-medium"}>{r.products?.name}</TableCell>
                    <TableCell className="font-mono text-xs">{r.products?.sku ?? "—"}</TableCell>
                    <TableCell>{r.warehouses?.name ?? "—"}</TableCell>
                    <TableCell className="text-right">{fmtNumber(onhand, 2)}</TableCell>
                    <TableCell className="text-right">{fmtNumber(r.qty_reserved, 2)}</TableCell>
                    <TableCell className="text-right">{fmtNumber(onhand - Number(r.qty_reserved), 2)}</TableCell>
                    <TableCell className="text-right">{fmtNumber(r.avg_cost, 4)}</TableCell>
                    <TableCell className="text-right font-medium">{fmtNumber(onhand * Number(r.avg_cost))}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div>{data?.total ?? 0} total</div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Prev</Button>
              <span className="self-center">Page {page}</span>
              <Button size="sm" variant="outline" onClick={() => setPage((p) => p + 1)} disabled={rows.length < pageSize}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
