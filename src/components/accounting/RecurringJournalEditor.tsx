import { useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import {
  createRecurringJournal,
  updateRecurringJournal,
} from "@/lib/accounting/recurring-journals.functions";
import { VOUCHER_TYPES } from "@/lib/accounting/voucher-series.functions";
import { useActiveCompany } from "@/lib/active-company";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { runOrQueue, queuedSaveMessage } from "@/lib/offline/outbox";
import { OUTBOX_KEYS } from "@/lib/offline/outbox-keys";
import { useOfflineDraft } from "@/lib/offline/draft-context";

export type EditorLine = {
  account_id: string; debit: number; credit: number;
  currency_code: string; exchange_rate: number; description: string;
};

export type EditorHeader = {
  id?: string;
  name: string;
  description: string;
  voucher_type: (typeof VOUCHER_TYPES)[number];
  currency_code: string;
  frequency: "daily" | "weekly" | "monthly" | "quarterly" | "yearly";
  interval_count: number;
  start_date: string;
  end_date: string;
  next_run_date: string;
  auto_post: boolean;
  require_approval: boolean;
  max_occurrences: string;
  narration_template: string;
  reference_prefix: string;
};

export function emptyLine(currency: string): EditorLine {
  return { account_id: "", debit: 0, credit: 0, currency_code: currency, exchange_rate: 1, description: "" };
}

export function makeInitialHeader(baseCurrency: string): EditorHeader {
  const today = new Date().toISOString().slice(0, 10);
  return {
    name: "", description: "",
    voucher_type: "general_journal",
    currency_code: baseCurrency,
    frequency: "monthly", interval_count: 1,
    start_date: today, end_date: "", next_run_date: today,
    auto_post: true, require_approval: false,
    max_occurrences: "", narration_template: "", reference_prefix: "REC",
  };
}

export function RecurringJournalEditor({
  initialHeader, initialLines, mode, footerExtra,
}: {
  initialHeader: EditorHeader;
  initialLines: EditorLine[];
  mode: "create" | "edit";
  footerExtra?: ReactNode;
}) {
  const draft = useOfflineDraft<EditorHeader & { lines: EditorLine[] }>(OUTBOX_KEYS.recurringJournal);
  const { companyId, branchId, company } = useActiveCompany();
  const baseCurrency = company?.base_currency_code ?? "USD";
  const navigate = useNavigate();

  const [h, setH] = useState<EditorHeader>(draft ? { ...initialHeader, ...draft.data, description: draft.data.description ?? "", end_date: draft.data.end_date ?? "", max_occurrences: draft.data.max_occurrences == null ? "" : String(draft.data.max_occurrences), narration_template: draft.data.narration_template ?? "", reference_prefix: draft.data.reference_prefix ?? "" } : initialHeader);
  const [lines, setLines] = useState<EditorLine[]>(
    draft?.data.lines ?? (initialLines.length >= 2 ? initialLines : [emptyLine(baseCurrency), emptyLine(baseCurrency)]),
  );
  const [saving, setSaving] = useState(false);

  const { data: accounts = [] } = useQuery({
    queryKey: ["coa-leaf", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chart_of_accounts")
        .select("id, code, name")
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

  const create = useServerFn(createRecurringJournal);
  const update = useServerFn(updateRecurringJournal);

  async function save() {
    if (!companyId) return;
    if (!h.name.trim()) return toast.error("Name is required");
    if (!totals.balanced) return toast.error("Template must be balanced and non-zero");
    if (lines.some((l) => !l.account_id)) return toast.error("Each line needs an account");
    setSaving(true);
    try {
      const payload = {
        companyId, branch_id: branchId,
        name: h.name.trim(),
        description: h.description || null,
        voucher_type: h.voucher_type,
        currency_code: h.currency_code,
        frequency: h.frequency,
        interval_count: Number(h.interval_count) || 1,
        start_date: h.start_date,
        end_date: h.end_date || null,
        next_run_date: h.next_run_date || h.start_date,
        auto_post: h.auto_post,
        require_approval: h.require_approval,
        max_occurrences: h.max_occurrences ? Number(h.max_occurrences) : null,
        narration_template: h.narration_template || null,
        reference_prefix: h.reference_prefix || null,
        notify_user_ids: [],
        lines: lines.map((l) => ({
          account_id: l.account_id,
          debit: Number(l.debit || 0),
          credit: Number(l.credit || 0),
          currency_code: l.currency_code,
          exchange_rate: Number(l.exchange_rate || 1),
          description: l.description || null,
        })),
      };
      if (mode === "create") {
        const r = await runOrQueue(OUTBOX_KEYS.recurringJournal, payload.name, payload, (d) => create({ data: d as typeof payload }), draft?.item.id);
        if (r.queued) {
          toast.success(queuedSaveMessage(r.item));
          if (draft) { draft.onSaved(); return; }
          navigate({ to: "/accounting/recurring-journals" });
          return;
        }
        toast.success("Recurring schedule created");
        navigate({ to: "/accounting/recurring-journals/$id", params: { id: r.result.id } });
      } else {
        if (!h.id) throw new Error("Schedule not found");
        const updatePayload = { ...payload, id: h.id };
        const r = await runOrQueue(OUTBOX_KEYS.recurringUpdate, payload.name, updatePayload, (d) => update({ data: d as typeof updatePayload }));
        toast.success(r.queued ? queuedSaveMessage(r.item) : "Schedule updated");
      }
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle>Schedule</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2"><Label>Name</Label>
            <Input value={h.name} onChange={(e) => setH({ ...h, name: e.target.value })} placeholder="e.g. Monthly rent expense" />
          </div>
          <div>
            <Label>Voucher type</Label>
            <Select value={h.voucher_type} onValueChange={(v) => setH({ ...h, voucher_type: v as never })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{VOUCHER_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Currency</Label>
            <Input value={h.currency_code} onChange={(e) => setH({ ...h, currency_code: e.target.value.toUpperCase() })} maxLength={3} />
          </div>
          <div>
            <Label>Frequency</Label>
            <Select value={h.frequency} onValueChange={(v) => setH({ ...h, frequency: v as never })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="quarterly">Quarterly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div><Label>Every N</Label>
            <Input type="number" min={1} value={h.interval_count} onChange={(e) => setH({ ...h, interval_count: Number(e.target.value) })} />
          </div>
          <div><Label>Start date</Label>
            <Input type="date" value={h.start_date} onChange={(e) => setH({ ...h, start_date: e.target.value, next_run_date: h.next_run_date || e.target.value })} />
          </div>
          <div><Label>End date (optional)</Label>
            <Input type="date" value={h.end_date} onChange={(e) => setH({ ...h, end_date: e.target.value })} />
          </div>
          <div><Label>Next run date</Label>
            <Input type="date" value={h.next_run_date} onChange={(e) => setH({ ...h, next_run_date: e.target.value })} />
          </div>
          <div><Label>Max occurrences (optional)</Label>
            <Input type="number" min={1} value={h.max_occurrences} onChange={(e) => setH({ ...h, max_occurrences: e.target.value })} />
          </div>
          <div><Label>Reference prefix</Label>
            <Input value={h.reference_prefix} onChange={(e) => setH({ ...h, reference_prefix: e.target.value })} maxLength={40} />
          </div>
          <div className="flex items-center justify-between rounded-md border p-3">
            <div>
              <Label className="text-sm">Auto-post</Label>
              <p className="text-xs text-muted-foreground">Post to GL immediately</p>
            </div>
            <Switch checked={h.auto_post} onCheckedChange={(v) => setH({ ...h, auto_post: v })} />
          </div>
          <div className="flex items-center justify-between rounded-md border p-3">
            <div>
              <Label className="text-sm">Require approval</Label>
              <p className="text-xs text-muted-foreground">Create as pending</p>
            </div>
            <Switch checked={h.require_approval} onCheckedChange={(v) => setH({ ...h, require_approval: v })} />
          </div>
          <div className="sm:col-span-2 lg:col-span-4"><Label>Description</Label>
            <Textarea rows={2} value={h.description} onChange={(e) => setH({ ...h, description: e.target.value })} />
          </div>
          <div className="sm:col-span-2 lg:col-span-4"><Label>Narration template</Label>
            <Textarea rows={2} value={h.narration_template} onChange={(e) => setH({ ...h, narration_template: e.target.value })} placeholder="Used as narration on generated entries" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Template lines</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setLines([...lines, emptyLine(h.currency_code)])}>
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
                    {accounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.code} — {a.name}</SelectItem>)}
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
                <Button variant="ghost" size="icon" aria-label="Remove line" disabled={lines.length <= 2} onClick={() => setLines(lines.filter((_, j) => j !== i))}>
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

      <div className="flex items-center justify-between gap-2">
        <div>{footerExtra}</div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate({ to: "/accounting/recurring-journals" })}>Cancel</Button>
          <Button onClick={save} disabled={saving || !totals.balanced}>
            {saving ? "Saving..." : mode === "create" ? "Create schedule" : "Save changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
