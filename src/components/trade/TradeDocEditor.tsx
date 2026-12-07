import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useActiveCompany } from "@/lib/active-company";
import { TRADE_DOCS, type TradeDocType } from "@/lib/trade/config";
import { getTradeDoc, saveTradeDoc } from "@/lib/trade/trade.functions";
import { runOrQueue, queuedSaveMessage } from "@/lib/offline/outbox";
import { OUTBOX_TRADE_SAVE } from "@/lib/offline/outbox-keys";
import { useOfflineDraft } from "@/lib/offline/draft-context";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, Plus } from "lucide-react";
import { useBranding } from "@/lib/branding/hooks";
import { ExportMenu } from "@/components/branding/ExportMenu";

type Row = {
  product_id?: string | null; description?: string;
  quantity: number; unit_price: number; discount_percent: number; tax_rate: number;
};

type SaveInput = { companyId: string; docType: TradeDocType; id?: string; header: Record<string, any>; items: any[] };

export function TradeDocEditor({ docType, id }: { docType: TradeDocType; id?: string }) {
  const draft = useOfflineDraft<SaveInput>(OUTBOX_TRADE_SAVE);
  const cfg = TRADE_DOCS[docType];
  const { companyId } = useActiveCompany();
  const brand = useBranding();
  const nav = useNavigate();
  const qc = useQueryClient();
  const partners = { data: [] as { id: string; label: string }[] };

  const [header, setHeader] = useState<Record<string, any>>(draft?.data.header ?? {
    doc_date: new Date().toISOString().slice(0, 10),
    partner_id: null, partner_name: "", reference: "", notes: "",
    currency_code: "USD", exchange_rate: 1, status: "draft",
    amount: 0,
  });
  const [items, setItems] = useState<Row[]>(draft?.data.items ?? []);

  const detail = useQuery({
    queryKey: ["trade-doc", docType, id, companyId],
    enabled: !!id && !!companyId,
    queryFn: () => {
      if (!id || !companyId) throw new Error("Select a company and document");
      return getTradeDoc({ data: { companyId, docType, id } });
    },
  });
  useEffect(() => {
    if (!detail.data) return;
    setHeader(detail.data.header);
    setItems((detail.data.items ?? []) as Row[]);
  }, [detail.data]);

  const save = useMutation({
    mutationFn: (vars: { data: SaveInput }) =>
      runOrQueue(OUTBOX_TRADE_SAVE, `${cfg.label} ${vars.data.header.reference || vars.data.header.partner_name || ""}`.trim(), vars.data, (d) =>
        saveTradeDoc({ data: d as SaveInput }), draft?.item.id,
      ),
    onSuccess: (r) => {
      if (r.queued) {
        toast.success(queuedSaveMessage(r.item));
        if (draft) { draft.onSaved(); return; }
        nav({ to: cfg.route as string });
        return;
      }
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["trade"] });
      if (!id) nav({ to: `${cfg.route}/$id` as string, params: { id: r.result.id } });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const addRow = () => setItems([...items, { quantity: 1, unit_price: 0, discount_percent: 0, tax_rate: 0 }]);
  const removeRow = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const setRow = (i: number, patch: Partial<Row>) =>
    setItems(items.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  const onSave = () => {
    if (!companyId) return;
    save.mutate({ data: { companyId, docType, ...(id || draft?.data.id ? { id: id ?? draft?.data.id } : {}), header, items: cfg.hasItems ? (items as any) : [] } });
  };

  if (!companyId) return <div className="p-6 text-muted-foreground">Select a company first.</div>;

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center gap-3 border-b pb-4" data-no-translate>
        {brand.logoDataUrl && <img src={brand.logoDataUrl} alt={`${brand.companyName} logo`} className="h-12 w-12 shrink-0 object-contain" />}
        <div className="min-w-0"><p className="break-words font-semibold">{brand.companyName}</p><p className="break-words text-xs text-muted-foreground">{[brand.legalName, brand.taxId, brand.address, brand.phone, brand.email].filter(Boolean).join(" · ")}</p></div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">{id ? `${cfg.label} ${header.doc_no ?? ""}` : `New ${cfg.label}`}</h1>
        <div className="flex gap-2">
          {id && detail.data && <ExportMenu payload={{
            title: `${cfg.label} ${detail.data.header.doc_no ?? ""}`, branding: brand,
            meta: [{ label: "Date", value: String(detail.data.header.doc_date ?? "") }, { label: "Currency", value: String(detail.data.header.currency_code ?? "") }, { label: "Partner", value: String(detail.data.header.partner_name ?? "") }],
            columns: cfg.hasItems ? [{ header: "Description", key: "description" }, { header: "Qty", key: "quantity" }, { header: "Unit Price", key: "unit_price" }, { header: "Total", key: "line_total" }] : [{ header: "Reference", key: "reference" }, { header: "Amount", key: "amount" }],
            rows: cfg.hasItems ? detail.data.items : [detail.data.header],
            totals: { line_total: Number(detail.data.header.total ?? 0) },
          }} />}
          <Button variant="outline" onClick={() => nav({ to: cfg.route as string })}>Back</Button>
          <Button onClick={onSave} disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Details</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-1">
            <Label>Date</Label>
            <Input type="date" value={header.doc_date ?? ""} onChange={(e) => setHeader({ ...header, doc_date: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label>Partner</Label>
            <select className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              value={header.partner_id ?? ""}
              onChange={(e) => {
                const p = partners.data?.find((x) => x.id === e.target.value);
                setHeader({ ...header, partner_id: e.target.value || null, partner_name: p?.label ?? "" });
              }}>
              <option value="">— select —</option>
              {(partners.data ?? []).map((p) => (<option key={p.id} value={p.id}>{p.label}</option>))}
            </select>
          </div>
          <div className="space-y-1">
            <Label>Reference</Label>
            <Input value={header.reference ?? ""} onChange={(e) => setHeader({ ...header, reference: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label>Currency</Label>
            <Input value={header.currency_code ?? "USD"} onChange={(e) => setHeader({ ...header, currency_code: e.target.value.toUpperCase() })} />
          </div>
          {!cfg.hasItems && (
            <div className="space-y-1">
              <Label>Amount</Label>
              <Input type="number" step="0.01" value={header.amount ?? 0}
                onChange={(e) => setHeader({ ...header, amount: Number(e.target.value) })} />
            </div>
          )}
          <div className="space-y-1 md:col-span-3">
            <Label>Notes</Label>
            <Input value={header.notes ?? ""} onChange={(e) => setHeader({ ...header, notes: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      {cfg.hasItems && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Line Items</CardTitle>
            <Button size="sm" variant="outline" onClick={addRow}><Plus className="mr-1 h-3 w-3" />Add line</Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead className="w-24">Qty</TableHead>
                  <TableHead className="w-28">Unit Price</TableHead>
                  <TableHead className="w-24">Disc %</TableHead>
                  <TableHead className="w-24">Tax %</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell><Input value={r.description ?? ""} onChange={(e) => setRow(i, { description: e.target.value })} /></TableCell>
                    <TableCell><Input type="number" step="0.01" value={r.quantity} onChange={(e) => setRow(i, { quantity: Number(e.target.value) })} /></TableCell>
                    <TableCell><Input type="number" step="0.01" value={r.unit_price} onChange={(e) => setRow(i, { unit_price: Number(e.target.value) })} /></TableCell>
                    <TableCell><Input type="number" step="0.01" value={r.discount_percent} onChange={(e) => setRow(i, { discount_percent: Number(e.target.value) })} /></TableCell>
                    <TableCell><Input type="number" step="0.01" value={r.tax_rate} onChange={(e) => setRow(i, { tax_rate: Number(e.target.value) })} /></TableCell>
                    <TableCell><Button size="icon" variant="ghost" aria-label="Remove row" onClick={() => removeRow(i)}><Trash2 className="h-4 w-4" /></Button></TableCell>
                  </TableRow>
                ))}
                {items.length === 0 && <TableRow><TableCell colSpan={6} className="text-muted-foreground">No lines yet.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
