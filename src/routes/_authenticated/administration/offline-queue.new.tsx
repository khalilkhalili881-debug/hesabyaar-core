import { pageHead } from "@/lib/branding/page-head";
/**
 * Offline Transaction Engine (v1.8.2) — Quick Entry
 *
 * Presentation-only local editor for offline transactions. Stores locally and
 * hands off to the sync engine (v1.8.3). Does not call the server.
 */
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Plus, Trash2, Save, Send, CloudOff } from "lucide-react";
import { toast } from "sonner";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useActiveCompany } from "@/lib/active-company";
import {
  buildOfflineTxn,
  calcOfflineTotals,
  offlineTxnQueue,
  OFFLINE_TXN_KINDS,
  OFFLINE_TXN_LABELS,
  validateOfflineTxn,
  type OfflineTxn,
  type OfflineTxnKind,
  type OfflineTxnLine,
} from "@/lib/offline";

export const Route = createFileRoute("/_authenticated/administration/offline-queue/new")({
  head: () => pageHead("Administration \u00b7 Offline Queue \u00b7 New | eKhata", "Administration \u00b7 Offline Queue \u00b7 New in eKhata: manage your business finances and daily operations."),

  component: NewOfflineTxnPage,
});

const KIND_NEEDS_LINES: OfflineTxnKind[] = [
  "sales_invoice",
  "purchase_invoice",
  "stock_movement",
  "stock_transfer",
  "stock_adjustment",
];

const KIND_NEEDS_AMOUNT: OfflineTxnKind[] = ["customer_payment", "supplier_payment", "cash_receipt"];

function emptyLine(): OfflineTxnLine {
  return { description: "", quantity: 1, unitPrice: 0, discount: 0, taxRate: 0 };
}

function fmt(n: number) {
  return new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
}

function NewOfflineTxnPage() {
  const { companyId, branchId } = useActiveCompany();
  const navigate = useNavigate();
  const [kind, setKind] = useState<OfflineTxnKind>("sales_invoice");
  const [partnerName, setPartnerName] = useState("");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [lines, setLines] = useState<OfflineTxnLine[]>([emptyLine()]);
  const [amount, setAmount] = useState<number>(0);
  const [busy, setBusy] = useState(false);

  const needsLines = KIND_NEEDS_LINES.includes(kind);
  const needsAmount = KIND_NEEDS_AMOUNT.includes(kind);

  const totals = useMemo(() => {
    if (needsAmount) {
      return { subtotal: amount, discountTotal: 0, taxTotal: 0, total: amount };
    }
    return calcOfflineTotals(lines);
  }, [needsAmount, amount, lines]);

  const addLine = () => setLines((prev) => [...prev, emptyLine()]);
  const removeLine = (i: number) => setLines((prev) => prev.filter((_, idx) => idx !== i));
  const setLine = (i: number, patch: Partial<OfflineTxnLine>) =>
    setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));

  const build = (): OfflineTxn | null => {
    if (!companyId) {
      toast.error("Select a company first");
      return null;
    }
    const txn = buildOfflineTxn({
      kind,
      companyId,
      branchId,
      header: {
        partnerName: partnerName || undefined,
        reference: reference || undefined,
        notes: notes || undefined,
        currency,
      },
      lines: needsAmount ? [] : lines,
    });
    if (needsAmount) {
      txn.subtotal = amount;
      txn.total = amount;
    }
    return txn;
  };

  const saveDraft = async () => {
    const txn = build();
    if (!txn) return;
    setBusy(true);
    try {
      await offlineTxnQueue.save(txn);
      toast.success("Saved offline (draft)");
      navigate({ to: "/administration/offline-queue" });
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    const txn = build();
    if (!txn) return;
    const v = validateOfflineTxn(txn);
    if (!v.ok) {
      toast.error(v.errors[0] ?? "Validation failed");
      return;
    }
    setBusy(true);
    try {
      await offlineTxnQueue.submit(txn);
      toast.success("Queued for synchronization");
      navigate({ to: "/administration/offline-queue" });
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Submit failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageContainer>
      <div className="mb-3">
        <Link
          to="/administration/offline-queue"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Offline Queue
        </Link>
      </div>
      <PageHeader
        icon={<CloudOff className="h-5 w-5" />}
        title="New Offline Transaction"
        description="Capture business activity locally. Nothing is sent to the server until synchronization runs."
        actions={<Badge variant="secondary">Local only</Badge>}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Details" className="lg:col-span-2">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label>Type</Label>
              <Select value={kind} onValueChange={(v) => setKind(v as OfflineTxnKind)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {OFFLINE_TXN_KINDS.map((k) => (
                    <SelectItem key={k} value={k}>{OFFLINE_TXN_LABELS[k]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Partner (customer / supplier)</Label>
              <Input
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value.slice(0, 120))}
                placeholder="Name"
              />
            </div>
            <div>
              <Label>Reference</Label>
              <Input value={reference} onChange={(e) => setReference(e.target.value.slice(0, 60))} placeholder="INV-001" />
            </div>
            <div>
              <Label>Currency</Label>
              <Input value={currency} onChange={(e) => setCurrency(e.target.value.slice(0, 6).toUpperCase())} />
            </div>
            <div className="sm:col-span-2">
              <Label>Notes</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value.slice(0, 1000))} rows={2} />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Totals">
          <div className="space-y-2 text-sm">
            <Row label="Subtotal" value={fmt(totals.subtotal)} />
            <Row label="Discount" value={fmt(totals.discountTotal)} />
            <Row label="Tax" value={fmt(totals.taxTotal)} />
            <div className="mt-2 flex items-center justify-between border-t pt-2 text-base font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{fmt(totals.total)}</span>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <Button onClick={submit} disabled={busy}>
              <Send className="mr-2 h-4 w-4" /> Queue for sync
            </Button>
            <Button variant="outline" onClick={saveDraft} disabled={busy}>
              <Save className="mr-2 h-4 w-4" /> Save draft
            </Button>
          </div>
        </SectionCard>
      </div>

      {needsAmount ? (
        <SectionCard title="Amount" className="mt-4">
          <div className="max-w-xs">
            <Label>Amount</Label>
            <Input
              type="number"
              min={0}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
        </SectionCard>
      ) : needsLines ? (
        <SectionCard title="Lines" className="mt-4">
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">Description</th>
                  <th className="px-3 py-2 w-24">Qty</th>
                  <th className="px-3 py-2 w-28">Unit price</th>
                  <th className="px-3 py-2 w-24">Disc %</th>
                  <th className="px-3 py-2 w-24">Tax %</th>
                  <th className="px-3 py-2 w-10" />
                </tr>
              </thead>
              <tbody>
                {lines.map((l, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-3 py-2">
                      <Input
                        value={l.description}
                        onChange={(e) => setLine(i, { description: e.target.value.slice(0, 200) })}
                        placeholder="Item description"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number" min={0} step="1"
                        value={l.quantity}
                        onChange={(e) => setLine(i, { quantity: Number(e.target.value) || 0 })}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number" min={0} step="0.01"
                        value={l.unitPrice}
                        onChange={(e) => setLine(i, { unitPrice: Number(e.target.value) || 0 })}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number" min={0} max={100} step="0.01"
                        value={l.discount ?? 0}
                        onChange={(e) => setLine(i, { discount: Number(e.target.value) || 0 })}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input
                        type="number" min={0} max={100} step="0.01"
                        value={l.taxRate ?? 0}
                        onChange={(e) => setLine(i, { taxRate: Number(e.target.value) || 0 })}
                      />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <Button size="sm" variant="ghost" onClick={() => removeLine(i)} disabled={lines.length <= 1}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-2">
            <Button size="sm" variant="outline" onClick={addLine}>
              <Plus className="mr-2 h-4 w-4" /> Add line
            </Button>
          </div>
        </SectionCard>
      ) : null}
    </PageContainer>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-muted-foreground">
      <span>{label}</span>
      <span className="tabular-nums text-foreground">{value}</span>
    </div>
  );
}
