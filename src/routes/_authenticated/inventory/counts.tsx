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
import { Badge } from "@/components/ui/badge";
import { useActiveCompany } from "@/lib/active-company";
import { createCount, listCounts } from "@/lib/inventory/stock.functions";
import { useWarehouses } from "@/lib/inventory/hooks";

export const Route = createFileRoute("/_authenticated/inventory/counts")({
  head: () => pageHead("Inventory \u00b7 Counts | eKhata", "Inventory \u00b7 Counts in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { companyId } = useActiveCompany();
  const warehouses = useWarehouses(companyId);
  const listFn = useServerFn(listCounts);
  const createFnLocal = useServerFn(createCount);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ warehouse_id: "", count_date: new Date().toISOString().slice(0, 10), notes: "" });

  const { data = [], refetch } = useQuery({
    queryKey: ["counts", companyId], enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId! } }),
  });

  const save = useMutation({
    mutationFn: () => createFnLocal({ data: {
      companyId: companyId!, warehouse_id: form.warehouse_id,
      count_date: form.count_date, notes: form.notes || null,
    } }),
    onSuccess: () => { toast.success("Count created"); setOpen(false); refetch(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = data as Array<{ id: string; doc_no: string; count_date: string; status: string; warehouses: { name: string } | null; notes: string | null }>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Stock Counts</h1>
          <p className="text-sm text-muted-foreground">Physical count sessions with variance tracking.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button>New Count</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Stock Count</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Warehouse</Label>
                <Select value={form.warehouse_id} onValueChange={(v) => setForm({ ...form, warehouse_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>{(warehouses.data ?? []).map((w) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Count Date</Label><Input type="date" value={form.count_date} onChange={(e) => setForm({ ...form, count_date: e.target.value })} /></div>
              <div><Label>Notes</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            </div>
            <DialogFooter><Button onClick={() => save.mutate()} disabled={!form.warehouse_id || save.isPending}>Save</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card><CardContent className="pt-4">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Doc No</TableHead><TableHead>Date</TableHead><TableHead>Warehouse</TableHead>
            <TableHead>Status</TableHead><TableHead>Notes</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="py-6 text-center text-muted-foreground">No counts.</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono">{r.doc_no}</TableCell>
                <TableCell>{r.count_date}</TableCell>
                <TableCell>{r.warehouses?.name}</TableCell>
                <TableCell><Badge variant="outline">{r.status}</Badge></TableCell>
                <TableCell className="text-muted-foreground">{r.notes ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>
    </div>
  );
}
