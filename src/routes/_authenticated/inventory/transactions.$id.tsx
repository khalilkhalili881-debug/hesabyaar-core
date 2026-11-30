import { pageHead } from "@/lib/branding/page-head";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useActiveCompany } from "@/lib/active-company";
import { getStockTxn, postStockTxn, voidStockTxn } from "@/lib/inventory/stock.functions";
import { STOCK_TXN_TYPES, TXN_STATUS_COLOR, fmtNumber } from "@/lib/inventory/hooks";

export const Route = createFileRoute("/_authenticated/inventory/transactions/$id")({
  head: () => pageHead("Inventory \u00b7 Transactions \u00b7 Details | eKhata", "Inventory \u00b7 Transactions \u00b7 Details in eKhata: manage your business finances and daily operations."),
 component: Page });

function Page() {
  const { id } = Route.useParams();
  const { companyId } = useActiveCompany();
  const getFn = useServerFn(getStockTxn);
  const postFn = useServerFn(postStockTxn);
  const voidFn = useServerFn(voidStockTxn);
  const [reason, setReason] = useState("");

  const { data, refetch } = useQuery({
    queryKey: ["stock-txn", id, companyId], enabled: !!companyId,
    queryFn: () => getFn({ data: { companyId: companyId!, id } }),
  });

  const post = useMutation({
    mutationFn: () => postFn({ data: { companyId: companyId!, id } }),
    onSuccess: () => { toast.success("Posted"); refetch(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const rev = useMutation({
    mutationFn: () => voidFn({ data: { companyId: companyId!, id, reason: reason || "Reversal" } }),
    onSuccess: () => { toast.success("Voided"); refetch(); },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!data) return <div className="text-muted-foreground">Loading...</div>;
  const h = data.header as { id: string; doc_no: string; txn_type: string; status: string; txn_date: string; notes: string | null; warehouses: { name: string } | null; dest: { name: string } | null };
  const lines = data.lines as Array<{ id: string; line_no: number; quantity: number; unit_cost: number; total_cost: number; notes: string | null; products: { name: string; sku: string | null } | null; inventory_batches: { batch_no: string } | null }>;
  const total = lines.reduce((s, l) => s + Number(l.total_cost || 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{h.doc_no}</h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="outline">{STOCK_TXN_TYPES.find((t) => t.value === h.txn_type)?.label ?? h.txn_type}</Badge>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${TXN_STATUS_COLOR[h.status]}`}>{h.status}</span>
            <span>{h.txn_date}</span>
          </div>
        </div>
        <div className="flex gap-2">
          {h.status === "draft" && <Button onClick={() => post.mutate()} disabled={post.isPending}>Post</Button>}
          {h.status === "posted" && (
            <>
              <Input placeholder="Reversal reason" value={reason} onChange={(e) => setReason(e.target.value)} className="w-56" />
              <Button variant="destructive" onClick={() => { if (confirm("Void this transaction?")) rev.mutate(); }} disabled={rev.isPending}>Void</Button>
            </>
          )}
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Details</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
          <div><div className="text-muted-foreground">Warehouse</div><div>{h.warehouses?.name}{h.dest?.name ? ` → ${h.dest.name}` : ""}</div></div>
          <div className="md:col-span-3"><div className="text-muted-foreground">Notes</div><div>{h.notes ?? "—"}</div></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Lines</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead className="w-12">#</TableHead><TableHead>Product</TableHead><TableHead>Batch</TableHead>
              <TableHead className="text-right">Qty</TableHead><TableHead className="text-right">Unit Cost</TableHead>
              <TableHead className="text-right">Total</TableHead><TableHead>Notes</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {lines.map((l) => (
                <TableRow key={l.id}>
                  <TableCell>{l.line_no}</TableCell>
                  <TableCell><div className="font-medium">{l.products?.name}</div><div className="text-xs text-muted-foreground">{l.products?.sku}</div></TableCell>
                  <TableCell>{l.inventory_batches?.batch_no ?? "—"}</TableCell>
                  <TableCell className="text-right">{fmtNumber(l.quantity, 2)}</TableCell>
                  <TableCell className="text-right">{fmtNumber(l.unit_cost, 4)}</TableCell>
                  <TableCell className="text-right font-medium">{fmtNumber(l.total_cost)}</TableCell>
                  <TableCell className="text-muted-foreground">{l.notes ?? "—"}</TableCell>
                </TableRow>
              ))}
              <TableRow><TableCell colSpan={5} className="text-right font-medium">Total</TableCell><TableCell className="text-right font-semibold">{fmtNumber(total)}</TableCell><TableCell /></TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
