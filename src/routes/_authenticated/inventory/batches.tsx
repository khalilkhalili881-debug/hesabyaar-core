import { pageHead } from "@/lib/branding/page-head";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useActiveCompany } from "@/lib/active-company";
import { listBatches, upsertBatch } from "@/lib/inventory/stock.functions";
import { useProductLookup } from "@/lib/inventory/hooks";

export const Route = createFileRoute("/_authenticated/inventory/batches")({
  head: () => pageHead("Inventory \u00b7 Batches | eKhata", "Inventory \u00b7 Batches in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId } = useActiveCompany();
  const products = useProductLookup(companyId);
  const listFn = useServerFn(listBatches);
  const upFn = useServerFn(upsertBatch);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ product_id: "", batch_no: "", mfg_date: "", expiry_date: "", supplier_name: "", cost_price: "", notes: "" });

  const { data = [], refetch } = useQuery({
    queryKey: ["batches", companyId], enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId! } }),
  });

  const save = useMutation({
    mutationFn: () => upFn({ data: {
      companyId: companyId!,
      product_id: form.product_id, batch_no: form.batch_no,
      mfg_date: form.mfg_date || null, expiry_date: form.expiry_date || null,
      supplier_name: form.supplier_name || null,
      cost_price: form.cost_price ? Number(form.cost_price) : null,
      notes: form.notes || null,
    } }),
    onSuccess: () => { toast.success("Saved"); setOpen(false); refetch(); setForm({ product_id: "", batch_no: "", mfg_date: "", expiry_date: "", supplier_name: "", cost_price: "", notes: "" }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = data as Array<{ id: string; batch_no: string; mfg_date: string | null; expiry_date: string | null; supplier_name: string | null; cost_price: number | null; products: { name: string; sku: string | null } | null }>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Batches</h1>
          <p className="text-sm text-muted-foreground">Lot / batch tracking with expiry.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button>New Batch</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Batch</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Product</Label>
                <Select value={form.product_id} onValueChange={(v) => setForm({ ...form, product_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>{(products.data ?? []).map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Batch No</Label><Input value={form.batch_no} onChange={(e) => setForm({ ...form, batch_no: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>Mfg Date</Label><Input type="date" value={form.mfg_date} onChange={(e) => setForm({ ...form, mfg_date: e.target.value })} /></div>
                <div><Label>Expiry Date</Label><Input type="date" value={form.expiry_date} onChange={(e) => setForm({ ...form, expiry_date: e.target.value })} /></div>
              </div>
              <div><Label>Supplier</Label><Input value={form.supplier_name} onChange={(e) => setForm({ ...form, supplier_name: e.target.value })} /></div>
              <div><Label>Cost Price</Label><Input type="number" step="any" value={form.cost_price} onChange={(e) => setForm({ ...form, cost_price: e.target.value })} /></div>
              <div><Label>Notes</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            </div>
            <DialogFooter><Button onClick={() => save.mutate()} disabled={!form.product_id || !form.batch_no || save.isPending}>Save</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card><CardContent className="pt-4">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Batch #</TableHead><TableHead>Product</TableHead><TableHead>Mfg</TableHead>
            <TableHead>Expiry</TableHead><TableHead>Supplier</TableHead><TableHead className="text-right">Cost</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="py-6 text-center text-muted-foreground">No batches.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono">{r.batch_no}</TableCell>
                <TableCell>{r.products?.name}</TableCell>
                <TableCell>{r.mfg_date ?? "—"}</TableCell>
                <TableCell>{r.expiry_date ?? "—"}</TableCell>
                <TableCell>{r.supplier_name ?? "—"}</TableCell>
                <TableCell className="text-right">{r.cost_price ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>
    </div>
  );
}
