import { pageHead } from "@/lib/branding/page-head";
import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, Plus } from "lucide-react";
import { useActiveCompany } from "@/lib/active-company";
import { createStockTxn } from "@/lib/inventory/stock.functions";
import { runOrQueue, queuedSaveMessage } from "@/lib/offline/outbox";
import { OUTBOX_KEYS } from "@/lib/offline/outbox-keys";
import { useOfflineDraft } from "@/lib/offline/draft-context";
import { STOCK_TXN_TYPES, useProductLookup, useWarehouses } from "@/lib/inventory/hooks";

export const Route = createFileRoute("/_authenticated/inventory/transactions/new")({
  head: () => pageHead("Inventory \u00b7 Transactions \u00b7 New | eKhata", "Inventory \u00b7 Transactions \u00b7 New in eKhata: manage your business finances and daily operations."),
 component: Page });

type Line = { product_id: string; quantity: string; unit_cost: string; notes: string };

export function Page() {
  const draft = useOfflineDraft<{ txn_type: string; warehouse_id: string; dest_warehouse_id: string | null; txn_date: string; notes: string | null; post: boolean; lines: Array<{product_id: string; quantity: number; unit_cost: number; notes: string | null}> }>(OUTBOX_KEYS.stock);
  const { companyId, branchId } = useActiveCompany();
  const navigate = useNavigate();
  const warehouses = useWarehouses(companyId);
  const products = useProductLookup(companyId);
  const createFn = useServerFn(createStockTxn);

  const [txnType, setTxnType] = useState<string>(draft?.data.txn_type ?? "purchase_receipt");
  const [warehouseId, setWarehouseId] = useState<string>(draft?.data.warehouse_id ?? "");
  const [destWarehouseId, setDestWarehouseId] = useState<string>(draft?.data.dest_warehouse_id ?? "");
  const [txnDate, setTxnDate] = useState<string>(draft?.data.txn_date ?? new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState(draft?.data.notes ?? "");
  const [lines, setLines] = useState<Line[]>(draft?.data.lines.map((l) => ({ product_id: l.product_id, quantity: String(l.quantity), unit_cost: String(l.unit_cost), notes: l.notes ?? "" })) ?? [{ product_id: "", quantity: "", unit_cost: "", notes: "" }]);
  const [postNow, setPostNow] = useState(draft?.data.post ?? true);

  const isTransfer = txnType === "transfer_out";
  const showCost = useMemo(() => {
    const t = STOCK_TXN_TYPES.find((x) => x.value === txnType);
    return (t?.dir ?? 0) >= 1; // inbound => cost needed
  }, [txnType]);

  function setLine(i: number, patch: Partial<Line>) {
    setLines((s) => s.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  }

  const create = useMutation({
    mutationFn: async () => {
      if (!warehouseId) throw new Error("Select a warehouse");
      if (isTransfer && !destWarehouseId) throw new Error("Select a destination warehouse");
      if (isTransfer && destWarehouseId === warehouseId) throw new Error("Source and destination must differ");
      const valid = lines.filter((l) => l.product_id && Number(l.quantity) > 0);
      if (!valid.length) throw new Error("Add at least one line");
      const payload = {
        companyId: companyId!,
        branch_id: branchId ?? null,
        warehouse_id: warehouseId,
        dest_warehouse_id: isTransfer ? destWarehouseId : null,
        txn_type: txnType as "opening" | "purchase_receipt" | "purchase_return" | "sales_issue" | "sales_return" | "transfer_out" | "adjustment" | "damaged" | "lost" | "expired" | "production_consumption" | "production_output",
        txn_date: txnDate,
        notes: notes || null,
        lines: valid.map((l) => ({
          product_id: l.product_id,
          quantity: Number(l.quantity),
          unit_cost: showCost ? Number(l.unit_cost || 0) : 0,
          notes: l.notes || null,
        })),
        post: postNow,
      };
      return runOrQueue(OUTBOX_KEYS.stock, `${txnDate} · ${STOCK_TXN_TYPES.find((t) => t.value === txnType)?.label ?? txnType}`, payload, (d) => createFn({ data: d as typeof payload }), draft?.item.id);
    },
    onSuccess: (q) => {
      if (q.queued) {
        toast.success(queuedSaveMessage(q.item));
        if (draft) { draft.onSaved(); return; }
        navigate({ to: "/inventory/transactions" });
        return;
      }
      const r = q.result;
      toast.success("Movement saved" + (postNow ? " and posted" : ""));
      navigate({ to: "/inventory/transactions/$id", params: { id: (r as { id: string }).id } });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">New Stock Movement</h1>

      <Card>
        <CardHeader><CardTitle className="text-base">Header</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Field label="Type" required>
            <Select value={txnType} onValueChange={setTxnType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {STOCK_TXN_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label={isTransfer ? "Source Warehouse" : "Warehouse"} required>
            <Select value={warehouseId} onValueChange={setWarehouseId}>
              <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
              <SelectContent>
                {(warehouses.data ?? []).map((w) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          {isTransfer && (
            <Field label="Destination Warehouse" required>
              <Select value={destWarehouseId} onValueChange={setDestWarehouseId}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  {(warehouses.data ?? []).filter((w) => w.id !== warehouseId).map((w) => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
          )}
          <Field label="Date"><Input type="date" value={txnDate} onChange={(e) => setTxnDate(e.target.value)} /></Field>
          <div className="md:col-span-3"><Field label="Notes"><Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Lines</CardTitle>
          <Button size="sm" variant="outline" onClick={() => setLines((s) => [...s, { product_id: "", quantity: "", unit_cost: "", notes: "" }])}>
            <Plus className="mr-1 h-4 w-4" /> Add line
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="w-32 text-right">Qty</TableHead>
                {showCost && <TableHead className="w-36 text-right">Unit Cost</TableHead>}
                <TableHead>Notes</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {lines.map((l, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Select value={l.product_id} onValueChange={(v) => {
                      const p = (products.data ?? []).find((x) => x.id === v);
                      setLine(i, { product_id: v, unit_cost: l.unit_cost || String(p?.cost_price ?? "") });
                    }}>
                      <SelectTrigger><SelectValue placeholder="Select product..." /></SelectTrigger>
                      <SelectContent>
                        {(products.data ?? []).map((p) => (
                          <SelectItem key={p.id} value={p.id}>{p.name}{p.sku ? ` (${p.sku})` : ""}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell><Input type="number" step="any" className="text-right" value={l.quantity} onChange={(e) => setLine(i, { quantity: e.target.value })} /></TableCell>
                  {showCost && <TableCell><Input type="number" step="any" className="text-right" value={l.unit_cost} onChange={(e) => setLine(i, { unit_cost: e.target.value })} /></TableCell>}
                  <TableCell><Input value={l.notes} onChange={(e) => setLine(i, { notes: e.target.value })} /></TableCell>
                  <TableCell><Button size="icon" variant="ghost" onClick={() => setLines((s) => s.filter((_, x) => x !== i))}><Trash2 className="h-4 w-4" /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={postNow} onChange={(e) => setPostNow(e.target.checked)} /> Post immediately
        </label>
        <Button onClick={() => create.mutate()} disabled={create.isPending}>{create.isPending ? "Saving..." : "Save Movement"}</Button>
      </div>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label>{label}{required && <span className="text-destructive"> *</span>}</Label>
      {children}
    </div>
  );
}
