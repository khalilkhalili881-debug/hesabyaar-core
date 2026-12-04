import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { createJournal } from "@/lib/accounting/journal-entries.functions";
import { VOUCHER_TYPES } from "@/lib/accounting/voucher-series.functions";
import { useActiveCompany, canWriteAccounting } from "@/lib/active-company";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { runOrQueue, queuedSaveMessage } from "@/lib/offline/outbox";
import { OUTBOX_KEYS } from "@/lib/offline/outbox-keys";
import { useOfflineDraft } from "@/lib/offline/draft-context";

export const Route = createFileRoute("/_authenticated/accounting/journal-entries/new")({
  head: () => pageHead("Accounting \u00b7 Journal Entries \u00b7 New | eKhata", "Accounting \u00b7 Journal Entries \u00b7 New in eKhata: manage your business finances and daily operations."),

  component: NewJournalPage,
});

type Line = {
  account_id: string; debit: number; credit: number;
  currency_code: string; exchange_rate: number; description: string;
};

function emptyLine(currency: string): Line {
  return { account_id: "", debit: 0, credit: 0, currency_code: currency, exchange_rate: 1, description: "" };
}

export function NewJournalPage() {
  const draft = useOfflineDraft<{ voucher_type: (typeof VOUCHER_TYPES)[number]; posting_date: string; reference_number: string | null; narration: string | null; lines: Line[] }>(OUTBOX_KEYS.journal);
  const { companyId, branchId, role, company } = useActiveCompany();
  const canEdit = canWriteAccounting(role);
  const navigate = useNavigate();
  const baseCurrency = company?.base_currency_code ?? "USD";

  const [voucherType, setVoucherType] = useState<(typeof VOUCHER_TYPES)[number]>(draft?.data.voucher_type ?? "general_journal");
  const [postingDate, setPostingDate] = useState(draft?.data.posting_date ?? new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState(draft?.data.reference_number ?? "");
  const [narration, setNarration] = useState(draft?.data.narration ?? "");
  const [lines, setLines] = useState<Line[]>(draft?.data.lines ?? [emptyLine(baseCurrency), emptyLine(baseCurrency)]);
  const [saving, setSaving] = useState(false);

  const { data: accounts = [] } = useQuery({
    queryKey: ["coa-leaf", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chart_of_accounts")
        .select("id, code, name, is_group, is_active")
        .eq("company_id", companyId!).is("deleted_at", null)
        .eq("is_group", false).eq("is_active", true)
        .order("code");
      if (error) throw error;
      return data;
    },
  });

  const totals = useMemo(() => {
    const d = lines.reduce((s, l) => s + Number(l.debit || 0), 0);
    const c = lines.reduce((s, l) => s + Number(l.credit || 0), 0);
    return { d, c, balanced: Math.abs(d - c) < 1e-6 && d > 0 };
  }, [lines]);

  const create = useServerFn(createJournal);

  async function save() {
    if (!companyId) return;
    if (!totals.balanced) return toast.error("Journal must be balanced and non-zero");
    if (lines.some((l) => !l.account_id)) return toast.error("Each line needs an account");
    setSaving(true);
    try {
      const payload = {
        companyId, branch_id: branchId, voucher_type: voucherType,
        posting_date: postingDate,
        reference_number: reference || null,
        narration: narration || null,
        currency_code: baseCurrency,
        lines: lines.map((l) => ({
          account_id: l.account_id,
          debit: Number(l.debit || 0),
          credit: Number(l.credit || 0),
          currency_code: l.currency_code,
          exchange_rate: Number(l.exchange_rate || 1),
          description: l.description || null,
        })),
      };
      const r = await runOrQueue(OUTBOX_KEYS.journal, `${postingDate} · ${reference || narration || "Journal entry"}`, payload, (d) => create({ data: d as typeof payload }), draft?.item.id);
      if (r.queued) {
        toast.success(queuedSaveMessage(r.item));
        if (draft) { draft.onSaved(); return; }
        navigate({ to: "/accounting/journal-entries" });
        return;
      }
      toast.success(`Created ${r.result.voucher_number}`);
      navigate({ to: "/accounting/journal-entries/$id", params: { id: r.result.id } });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (!canEdit) return <div className="text-sm text-muted-foreground">You do not have permission to create journal entries.</div>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">New Journal Entry</h1>
        <p className="text-sm text-muted-foreground">Draft a balanced double-entry transaction</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Header</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label>Voucher type</Label>
            <Select value={voucherType} onValueChange={(v) => setVoucherType(v as never)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {VOUCHER_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div><Label>Posting date</Label><Input type="date" value={postingDate} onChange={(e) => setPostingDate(e.target.value)} /></div>
          <div><Label>Reference</Label><Input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Optional" /></div>
          <div className="sm:col-span-2 lg:col-span-4"><Label>Narration</Label><Textarea rows={2} value={narration} onChange={(e) => setNarration(e.target.value)} /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Lines</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setLines([...lines, emptyLine(baseCurrency)])}>
            <Plus className="h-4 w-4" /> Add line
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {lines.map((l, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-12 md:col-span-4">
                {i === 0 && <Label>Account</Label>}
                <Select value={l.account_id} onValueChange={(v) => {
                  const n = [...lines]; n[i] = { ...n[i], account_id: v }; setLines(n);
                }}>
                  <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
                  <SelectContent>
                    {accounts.map((a) => (
                      <SelectItem key={a.id} value={a.id}>{a.code} — {a.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-6 md:col-span-2">
                {i === 0 && <Label>Debit</Label>}
                <Input type="number" step="0.01" min="0" value={l.debit} onChange={(e) => {
                  const n = [...lines]; n[i] = { ...n[i], debit: Number(e.target.value), credit: 0 }; setLines(n);
                }} />
              </div>
              <div className="col-span-6 md:col-span-2">
                {i === 0 && <Label>Credit</Label>}
                <Input type="number" step="0.01" min="0" value={l.credit} onChange={(e) => {
                  const n = [...lines]; n[i] = { ...n[i], credit: Number(e.target.value), debit: 0 }; setLines(n);
                }} />
              </div>
              <div className="col-span-10 md:col-span-3">
                {i === 0 && <Label>Description</Label>}
                <Input value={l.description} onChange={(e) => {
                  const n = [...lines]; n[i] = { ...n[i], description: e.target.value }; setLines(n);
                }} />
              </div>
              <div className="col-span-2 md:col-span-1 flex justify-end">
                <Button variant="ghost" size="icon" disabled={lines.length <= 2} onClick={() => setLines(lines.filter((_, j) => j !== i))}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
          <div className="flex items-center justify-end gap-6 border-t pt-3 text-sm tabular-nums">
            <div>Debit: <strong>{totals.d.toFixed(2)}</strong></div>
            <div>Credit: <strong>{totals.c.toFixed(2)}</strong></div>
            <div className={totals.balanced ? "text-emerald-600" : "text-destructive"}>
              {totals.balanced ? "Balanced" : `Off by ${(totals.d - totals.c).toFixed(2)}`}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => navigate({ to: "/accounting/journal-entries" })}>Cancel</Button>
        <Button onClick={save} disabled={saving || !totals.balanced}>{saving ? "Saving..." : "Save draft"}</Button>
      </div>
    </div>
  );
}
