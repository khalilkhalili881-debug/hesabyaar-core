import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useActiveCompany } from "@/lib/active-company";
import {
  TREASURY_KINDS, DOC_TYPE_LABELS, type TreasuryKind, type TreasuryDocType,
} from "@/lib/treasury/config";
import {
  getTreasuryTxn, saveTreasuryTxn, postTreasuryTxn,
  saveAllocations, listOutstandingDocs,
} from "@/lib/treasury/treasury.functions";
import { useTreasuryAccountOptions, usePartnerOptions, fmtMoney } from "@/lib/treasury/hooks";
import { runOrQueue, queuedSaveMessage } from "@/lib/offline/outbox";
import { OUTBOX_KEYS } from "@/lib/offline/outbox-keys";
import { useOfflineDraft } from "@/lib/offline/draft-context";
import { PendingSyncList } from "@/components/app-shell/PendingSyncList";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type HeaderState = {
  doc_type: TreasuryDocType;
  doc_date: string;
  from_account_id: string | null;
  to_account_id: string | null;
  partner_id: string | null;
  currency_code: string;
  exchange_rate: number;
  amount: number;
  to_amount: number | null;
  to_exchange_rate: number | null;
  reference: string;
  description: string;
};

export function TreasuryTxnEditor({ kind, id }: { kind: TreasuryKind; id?: string }) {
  const draft = useOfflineDraft<HeaderState & { id?: string }>(OUTBOX_KEYS.treasury);
  const cfg = TREASURY_KINDS[kind];
  const { companyId } = useActiveCompany();
  const nav = useNavigate();
  const qc = useQueryClient();

  const [h, setH] = useState<HeaderState>(draft?.data ?? {
    doc_type: cfg.defaultDocType,
    doc_date: new Date().toISOString().slice(0, 10),
    from_account_id: null, to_account_id: null, partner_id: null,
    currency_code: "USD", exchange_rate: 1, amount: 0,
    to_amount: kind === "fx" ? 0 : null, to_exchange_rate: kind === "fx" ? 1 : null,
    reference: "", description: "",
  });
  const [status, setStatus] = useState<string>("draft");
  const [docNo, setDocNo] = useState<string>("");

  const accounts = useTreasuryAccountOptions(companyId);
  const partners = usePartnerOptions(companyId,
    kind === "receipt" ? "customer" : kind === "payment" ? "supplier" : undefined);

  const detail = useQuery({
    queryKey: ["treasury-txn", id, companyId],
    enabled: !!id && !!companyId,
    queryFn: () => {
      if (!id || !companyId) throw new Error("Select a company and transaction");
      return getTreasuryTxn({ data: { companyId, id } });
    },
  });
  // Populate from restored query data too; offline cache hits do not call queryFn.
  useEffect(() => {
    const t = detail.data?.header;
    if (!t) return;
    setH({
      doc_type: t.doc_type, doc_date: t.doc_date,
      from_account_id: t.from_account_id, to_account_id: t.to_account_id,
      partner_id: t.partner_id, currency_code: t.currency_code,
      exchange_rate: Number(t.exchange_rate ?? 1), amount: Number(t.amount ?? 0),
      to_amount: t.to_amount != null ? Number(t.to_amount) : null,
      to_exchange_rate: t.to_exchange_rate != null ? Number(t.to_exchange_rate) : null,
      reference: t.reference ?? "", description: t.description ?? "",
    });
    setStatus(t.status);
    setDocNo(t.doc_no);
  }, [detail.data]);

  // sync currency to selected from_account
  useEffect(() => {
    if (!h.from_account_id) return;
    const acc = accounts.data?.find((a) => a.id === h.from_account_id);
    if (acc && acc.currency_code !== h.currency_code && !id) {
      setH((prev) => ({ ...prev, currency_code: acc.currency_code }));
    }
  }, [h.from_account_id, accounts.data, id]); // eslint-disable-line

  const save = useMutation({
    mutationFn: (vars: { data: HeaderState & { companyId: string; id?: string } }) =>
      runOrQueue(OUTBOX_KEYS.treasury, `${cfg.label} · ${vars.data.doc_date} · ${vars.data.amount} ${vars.data.currency_code}`, vars.data, (d) =>
        saveTreasuryTxn({ data: d as typeof vars.data }), draft?.item.id,
      ),
    onSuccess: (r) => {
      if (r.queued) {
        toast.success(queuedSaveMessage(r.item));
        if (draft) { draft.onSaved(); return; }
        nav({ to: cfg.route as string });
        return;
      }
      const row = r.result;
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["treasury-txns"] });
      if (!id) nav({ to: `${cfg.route}/$id` as string, params: { id: row.id } });
      else setStatus(row.status);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const post = useMutation({
    mutationFn: postTreasuryTxn,
    onSuccess: (r) => {
      toast.success(`Posted ${r.voucher_number}`);
      qc.invalidateQueries({ queryKey: ["treasury-txns"] });
      qc.invalidateQueries({ queryKey: ["treasury-txn", id] });
      setStatus("posted");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const onSave = () => {
    if (!companyId) return;
    if (!h.from_account_id) { toast.error("Choose an account"); return; }
    if (cfg.hasToAccount && !h.to_account_id) { toast.error("Choose the destination account"); return; }
    if (h.amount <= 0) { toast.error("Amount must be positive"); return; }
    save.mutate({ data: { ...h, companyId, ...(id ? { id } : {}) } });
  };

  if (!companyId) return <div className="p-6 text-muted-foreground">Select a company first.</div>;

  const readOnly = status !== "draft";

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">
            {id ? `${cfg.label} ${docNo}` : `New ${cfg.label}`}
          </h1>
          <p className="text-sm text-muted-foreground">Status: {status}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => nav({ to: cfg.route as string })}>Back</Button>
          {!readOnly && (
            <Button onClick={onSave} disabled={save.isPending}>
              {save.isPending ? "Saving..." : "Save draft"}
            </Button>
          )}
          {id && status === "draft" && (
            <Button variant="default" onClick={() => post.mutate({ data: { companyId, id } })} disabled={post.isPending}>
              Post
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Details</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-1">
            <Label>Type</Label>
            <Select value={h.doc_type} onValueChange={(v) => setH({ ...h, doc_type: v as TreasuryDocType })} disabled={readOnly || !!id}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {cfg.docTypes.map((d) => (
                  <SelectItem key={d} value={d}>{DOC_TYPE_LABELS[d]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Date</Label>
            <Input type="date" value={h.doc_date} disabled={readOnly}
              onChange={(e) => setH({ ...h, doc_date: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label>Reference</Label>
            <Input value={h.reference} disabled={readOnly}
              onChange={(e) => setH({ ...h, reference: e.target.value })} />
          </div>

          <div className="space-y-1">
            <Label>{cfg.hasToAccount ? "From account" : "Account"}</Label>
            <Select value={h.from_account_id ?? ""} disabled={readOnly}
              onValueChange={(v) => setH({ ...h, from_account_id: v || null })}>
              <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
              <SelectContent>
                {(accounts.data ?? []).map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.name} — {a.currency_code}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {cfg.hasToAccount && (
            <div className="space-y-1">
              <Label>To account</Label>
              <Select value={h.to_account_id ?? ""} disabled={readOnly}
                onValueChange={(v) => setH({ ...h, to_account_id: v || null })}>
                <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
                <SelectContent>
                  {(accounts.data ?? []).filter((a) => a.id !== h.from_account_id).map((a) => (
                    <SelectItem key={a.id} value={a.id}>{a.name} — {a.currency_code}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {cfg.hasPartner && (
            <div className="space-y-1">
              <Label>Partner</Label>
              <Select value={h.partner_id ?? ""} disabled={readOnly}
                onValueChange={(v) => setH({ ...h, partner_id: v || null })}>
                <SelectTrigger><SelectValue placeholder="— none —" /></SelectTrigger>
                <SelectContent>
                  {(partners.data ?? []).map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.display_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-1">
            <Label>Currency</Label>
            <Input value={h.currency_code} disabled={readOnly}
              onChange={(e) => setH({ ...h, currency_code: e.target.value.toUpperCase().slice(0, 3) })} />
          </div>
          <div className="space-y-1">
            <Label>Exchange rate</Label>
            <Input type="number" step="0.0001" value={h.exchange_rate} disabled={readOnly}
              onChange={(e) => setH({ ...h, exchange_rate: Number(e.target.value) })} />
          </div>
          <div className="space-y-1">
            <Label>Amount</Label>
            <Input type="number" step="0.01" value={h.amount} disabled={readOnly}
              onChange={(e) => setH({ ...h, amount: Number(e.target.value) })} />
          </div>

          {kind === "fx" && (
            <>
              <div className="space-y-1">
                <Label>Received amount</Label>
                <Input type="number" step="0.01" value={h.to_amount ?? 0} disabled={readOnly}
                  onChange={(e) => setH({ ...h, to_amount: Number(e.target.value) })} />
              </div>
              <div className="space-y-1">
                <Label>Received rate</Label>
                <Input type="number" step="0.0001" value={h.to_exchange_rate ?? 1} disabled={readOnly}
                  onChange={(e) => setH({ ...h, to_exchange_rate: Number(e.target.value) })} />
              </div>
            </>
          )}

          <div className="space-y-1 md:col-span-3">
            <Label>Description</Label>
            <Textarea rows={2} value={h.description} disabled={readOnly}
              onChange={(e) => setH({ ...h, description: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      {cfg.hasPartner && id && h.partner_id && (
        <AllocationPanel
          companyId={companyId}
          txnId={id}
          partnerId={h.partner_id}
          side={kind === "receipt" ? "customer" : "supplier"}
          amount={h.amount}
          currency={h.currency_code}
          disabled={readOnly}
        />
      )}
    </div>
  );
}

function AllocationPanel({
  companyId, txnId, partnerId, side, amount, currency, disabled,
}: {
  companyId: string; txnId: string; partnerId: string;
  side: "customer" | "supplier"; amount: number; currency: string; disabled: boolean;
}) {
  const qc = useQueryClient();
  const outstanding = useQuery({
    queryKey: ["outstanding", companyId, partnerId, side],
    enabled: !!partnerId,
    queryFn: () => listOutstandingDocs({ data: { companyId, partnerId, side } }),
  });
  const existing = useQuery({
    queryKey: ["treasury-txn", txnId, "allocs"],
    queryFn: async () => {
      const r = await getTreasuryTxn({ data: { companyId, id: txnId } });
      return r.allocations;
    },
  });
  const [map, setMap] = useState<Record<string, number>>({});
  useEffect(() => {
    if (existing.data) {
      const m: Record<string, number> = {};
      for (const a of existing.data) m[a.target_id] = Number(a.amount);
      setMap(m);
    }
  }, [existing.data]);

  const save = useMutation({
    mutationFn: (vars: { data: { companyId: string; treasury_txn_id: string; lines: Array<{ target_type: "sales_invoice" | "purchase_invoice"; target_id: string; amount: number; currency_code: string }> } }) =>
      runOrQueue(OUTBOX_KEYS.allocations, `Payment allocation · ${amount} ${currency}`, vars.data, (d) => saveAllocations({ data: d as typeof vars.data })),
    onSuccess: (r) => { toast.success(r.queued ? queuedSaveMessage(r.item) : "Allocations saved"); qc.invalidateQueries({ queryKey: ["treasury-txn", txnId, "allocs"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const total = Object.values(map).reduce((s, n) => s + Number(n || 0), 0);
  const remaining = Number((amount - total).toFixed(2));

  const rows = outstanding.data ?? [];
  const targetType = side === "customer" ? "sales_invoice" : "purchase_invoice";

  const autoApply = () => {
    let left = amount;
    const next: Record<string, number> = {};
    for (const r of rows) {
      if (left <= 0) break;
      const take = Math.min(left, Number(r.outstanding));
      next[r.id] = Number(take.toFixed(2));
      left -= take;
    }
    setMap(next);
  };

  const onSave = () => {
    const lines = Object.entries(map)
      .filter(([, v]) => Number(v) > 0)
      .map(([target_id, v]) => ({
        target_type: targetType as any, target_id, amount: Number(v), currency_code: currency,
      }));
    save.mutate({ data: { companyId, treasury_txn_id: txnId, lines } });
  };

  return (
    <>
    <PendingSyncList outboxKey={OUTBOX_KEYS.allocations} match={(i) => {
      const d = i.data as { companyId?: string; treasury_txn_id?: string };
      return d.companyId === companyId && d.treasury_txn_id === txnId;
    }} />
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Payment allocation</CardTitle>
          <p className="text-sm text-muted-foreground">
            Applied {fmtMoney(total)} / {fmtMoney(amount)} · Remaining {fmtMoney(remaining)}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={autoApply} disabled={disabled}>Auto-apply</Button>
          <Button onClick={onSave} disabled={disabled || save.isPending}>Save allocations</Button>
        </div>
      </CardHeader>
      <CardContent>
        {rows.length === 0 && <div className="text-sm text-muted-foreground">{side === "customer" ? "No outstanding customer invoices for this partner." : "No outstanding supplier invoices for this partner."}</div>}
        {rows.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Outstanding</TableHead>
                <TableHead className="w-32">Apply</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r: any) => (
                <TableRow key={r.id}>
                  <TableCell>{r.doc_no}</TableCell>
                  <TableCell>{r.doc_date}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmtMoney(r.total)}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmtMoney(r.outstanding)}</TableCell>
                  <TableCell>
                    <Input type="number" step="0.01" value={map[r.id] ?? 0} disabled={disabled}
                      onChange={(e) => setMap({ ...map, [r.id]: Number(e.target.value) })} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
    </>
  );
}
