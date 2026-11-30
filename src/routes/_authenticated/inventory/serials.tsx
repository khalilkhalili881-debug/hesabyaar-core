import { pageHead } from "@/lib/branding/page-head";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useActiveCompany } from "@/lib/active-company";
import { listSerials, upsertSerial } from "@/lib/inventory/stock.functions";
import { useProductLookup, useWarehouses } from "@/lib/inventory/hooks";

export const Route = createFileRoute("/_authenticated/inventory/serials")({
  head: () => pageHead("Inventory \u00b7 Serials | eKhata", "Inventory \u00b7 Serials in eKhata: manage your business finances and daily operations."),
 component: Page });

const STATUSES = ["in_stock", "reserved", "sold", "returned", "damaged", "lost"] as const;

function Page() {
  const { companyId } = useActiveCompany();
  const products = useProductLookup(companyId);
  const warehouses = useWarehouses(companyId);
  const listFn = useServerFn(listSerials);
  const upFn = useServerFn(upsertSerial);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ product_id: "", serial_no: "", warehouse_id: "", status: "in_stock" as typeof STATUSES[number], warranty_until: "", notes: "" });
  const [filter, setFilter] = useState<string>("all");

  const { data = [], refetch } = useQuery({
    queryKey: ["serials", companyId, filter], enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId!, status: filter === "all" ? undefined : filter } }),
  });

  const save = useMutation({
    mutationFn: () => upFn({ data: {
      companyId: companyId!, product_id: form.product_id, serial_no: form.serial_no,
      warehouse_id: form.warehouse_id || null, status: form.status,
      warranty_until: form.warranty_until || null, notes: form.notes || null,
    } }),
    onSuccess: () => { toast.success("Saved"); setOpen(false); refetch(); setForm({ product_id: "", serial_no: "", warehouse_id: "", status: "in_stock", warranty_until: "", notes: "" }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = data as Array<{ id: string; serial_no: string; status: string; warranty_until: string | null; products: { name: string } | null; warehouses: { name: string } | null }>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Serial Numbers</h1>
          <p className="text-sm text-muted-foreground">Individual unit tracking.</p>
        </div>
        <div className="flex gap-2">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((s) => <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>)}
            </SelectContent>
          </Select>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button>New Serial</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New Serial</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>Product</Label>
                  <Select value={form.product_id} onValueChange={(v) => setForm({ ...form, product_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                    <SelectContent>{(products.data ?? []).map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Serial No</Label><Input value={form.serial_no} onChange={(e) => setForm({ ...form, serial_no: e.target.value })} /></div>
                <div><Label>Warehouse</Label>
                  <Select value={form.warehouse_id} onValueChange={(v) => setForm({ ...form, warehouse_id: v })}>
                    <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
                    <SelectContent>{(warehouses.data ?? []).map((w) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Status</Label>
                  <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as typeof STATUSES[number] })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Warranty Until</Label><Input type="date" value={form.warranty_until} onChange={(e) => setForm({ ...form, warranty_until: e.target.value })} /></div>
                <div><Label>Notes</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
              </div>
              <DialogFooter><Button onClick={() => save.mutate()} disabled={!form.product_id || !form.serial_no || save.isPending}>Save</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card><CardContent className="pt-4">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Serial</TableHead><TableHead>Product</TableHead><TableHead>Warehouse</TableHead>
            <TableHead>Status</TableHead><TableHead>Warranty</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="py-6 text-center text-muted-foreground">No serials.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono">{r.serial_no}</TableCell>
                <TableCell>{r.products?.name}</TableCell>
                <TableCell>{r.warehouses?.name ?? "—"}</TableCell>
                <TableCell><Badge variant="outline">{r.status.replace("_", " ")}</Badge></TableCell>
                <TableCell>{r.warranty_until ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>
    </div>
  );
}
