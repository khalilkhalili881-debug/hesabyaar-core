import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  listPostingRules, createPostingRule, updatePostingRule, archivePostingRule,
} from "@/lib/accounting/posting-rules.functions";
import { VOUCHER_TYPES } from "@/lib/accounting/voucher-series.functions";
import { useActiveCompany, canManageSettings } from "@/lib/active-company";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/accounting/posting-rules")({
  head: () => pageHead("Accounting \u00b7 Posting Rules | eKhata", "Accounting \u00b7 Posting Rules in eKhata: manage your business finances and daily operations."),

  component: PostingRulesPage,
});

type Rule = Awaited<ReturnType<typeof listPostingRules>>[number];

function PostingRulesPage() {
  const { companyId, role } = useActiveCompany();
  const canEdit = canManageSettings(role);
  const qc = useQueryClient();
  const list = useServerFn(listPostingRules);
  const archive = useServerFn(archivePostingRule);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Rule | null>(null);

  const { data: rules = [] } = useQuery({
    queryKey: ["posting-rules", companyId],
    enabled: !!companyId,
    queryFn: () => list({ data: { companyId: companyId! } }),
  });

  async function onArchive(id: string) {
    try { await archive({ data: { id, companyId: companyId! } });
      toast.success("Archived");
      qc.invalidateQueries({ queryKey: ["posting-rules", companyId] });
    } catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Posting Rules</h1>
          <p className="text-sm text-muted-foreground">
            Mappings used by the posting engine when other modules record a transaction
          </p>
        </div>
        {canEdit && (
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditing(null)}><Plus className="h-4 w-4" /> New rule</Button>
            </DialogTrigger>
            <RuleDialog key={editing?.id ?? "new"} rule={editing} companyId={companyId!} onClose={() => setOpen(false)} />
          </Dialog>
        )}
      </div>

      <div className="rounded-lg border bg-background p-3 sm:p-4">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Code</TableHead><TableHead>Name</TableHead>
            <TableHead>Voucher</TableHead><TableHead>Debit</TableHead>
            <TableHead>Credit</TableHead><TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rules.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground py-8">No rules</TableCell></TableRow>
            ) : rules.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono text-xs">{r.code}</TableCell>
                <TableCell>{r.name}</TableCell>
                <TableCell className="text-xs">{r.voucher_type}</TableCell>
                <TableCell className="font-mono text-xs">{r.debit_account_id?.slice(0, 8) ?? "—"}</TableCell>
                <TableCell className="font-mono text-xs">{r.credit_account_id?.slice(0, 8) ?? "—"}</TableCell>
                <TableCell>{r.is_active ? <Badge>Active</Badge> : <Badge variant="secondary">Inactive</Badge>}</TableCell>
                <TableCell className="text-right">
                  {canEdit && <>
                    <Button variant="ghost" size="icon" onClick={() => { setEditing(r); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => onArchive(r.id)}><Trash2 className="h-4 w-4" /></Button>
                  </>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function RuleDialog({
  rule, companyId, onClose,
}: { rule: Rule | null; companyId: string; onClose: () => void }) {
  const qc = useQueryClient();
  const create = useServerFn(createPostingRule);
  const update = useServerFn(updatePostingRule);
  const [code, setCode] = useState(rule?.code ?? "");
  const [name, setName] = useState(rule?.name ?? "");
  const [voucherType, setVoucherType] = useState<(typeof VOUCHER_TYPES)[number]>((rule?.voucher_type as never) ?? "general_journal");
  const [debit, setDebit] = useState(rule?.debit_account_id ?? "");
  const [credit, setCredit] = useState(rule?.credit_account_id ?? "");
  const [description, setDescription] = useState(rule?.description ?? "");
  const [active, setActive] = useState(rule?.is_active ?? true);
  const [saving, setSaving] = useState(false);

  const { data: accounts = [] } = useQuery({
    queryKey: ["coa-leaf-rules", companyId],
    queryFn: async () => {
      const { data } = await supabase
        .from("chart_of_accounts").select("id, code, name")
        .eq("company_id", companyId).is("deleted_at", null).eq("is_group", false).eq("is_active", true)
        .order("code");
      return data ?? [];
    },
  });

  async function save() {
    setSaving(true);
    try {
      const payload = {
        companyId, code, name, voucher_type: voucherType,
        debit_account_id: debit || null, credit_account_id: credit || null,
        description: description || null, is_active: active,
      };
      if (rule) await update({ data: { id: rule.id, ...payload } });
      else await create({ data: payload });
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["posting-rules", companyId] });
      onClose();
    } catch (e) { toast.error((e as Error).message); }
    finally { setSaving(false); }
  }

  return (
    <DialogContent className="max-w-lg">
      <DialogHeader><DialogTitle>{rule ? "Edit" : "New"} posting rule</DialogTitle></DialogHeader>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Code</Label><Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="CASH_SALE" /></div>
          <div><Label>Voucher type</Label>
            <Select value={voucherType} onValueChange={(v) => setVoucherType(v as never)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{VOUCHER_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Debit account</Label>
            <Select value={debit} onValueChange={setDebit}>
              <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
              <SelectContent>{accounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.code} — {a.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Credit account</Label>
            <Select value={credit} onValueChange={setCredit}>
              <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
              <SelectContent>{accounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.code} — {a.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        <div><Label>Description</Label><Input value={description ?? ""} onChange={(e) => setDescription(e.target.value)} /></div>
        <label className="flex items-center gap-2 text-sm"><Switch checked={active} onCheckedChange={setActive} /> Active</label>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={save} disabled={saving || !code || !name}>{saving ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </DialogContent>
  );
}
