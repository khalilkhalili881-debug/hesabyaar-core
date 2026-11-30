import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useActiveCompany, canWriteAccounting } from "@/lib/active-company";
import { DataToolbar, usePagination } from "@/components/data-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, ArrowUpDown, RotateCcw } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/accounting/chart-of-accounts")({
  head: () => pageHead("Accounting \u00b7 Chart Of Accounts | eKhata", "Accounting \u00b7 Chart Of Accounts in eKhata: manage your business finances and daily operations."),

  component: COAPage,
});

const CLASSES = [
  "asset","current_asset","non_current_asset","liability","current_liability","long_term_liability",
  "equity","revenue","cogs","operating_expense","other_income","other_expense","tax","contra",
] as const;

type Account = {
  id: string;
  code: string;
  name: string;
  account_class: string;
  normal_balance: "debit" | "credit";
  parent_id: string | null;
  currency_code: string;
  description: string | null;
  is_group: boolean;
  is_system: boolean;
  is_active: boolean;
  deleted_at: string | null;
};

function COAPage() {
  const { companyId, role } = useActiveCompany();
  const canEdit = canWriteAccounting(role);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState<string>("all");
  const [showDeleted, setShowDeleted] = useState(false);
  const [sortKey, setSortKey] = useState<"code" | "name">("code");
  const [editing, setEditing] = useState<Account | null>(null);
  const [open, setOpen] = useState(false);

  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ["coa", companyId, showDeleted],
    enabled: !!companyId,
    queryFn: async () => {
      let q = supabase.from("chart_of_accounts").select("*").eq("company_id", companyId!);
      if (!showDeleted) q = q.is("deleted_at", null);
      const { data, error } = await q.order("code");
      if (error) throw error;
      return data as Account[];
    },
  });

  const filtered = useMemo(() => {
    let r = accounts;
    if (classFilter !== "all") r = r.filter((a) => a.account_class === classFilter);
    if (search) {
      const s = search.toLowerCase();
      r = r.filter((a) => a.code.toLowerCase().includes(s) || a.name.toLowerCase().includes(s));
    }
    return [...r].sort((a, b) => String(a[sortKey]).localeCompare(String(b[sortKey])));
  }, [accounts, classFilter, search, sortKey]);

  const { current, Controls } = usePagination(filtered, 50);

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("chart_of_accounts")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Account archived");
      qc.invalidateQueries({ queryKey: ["coa", companyId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const restore = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("chart_of_accounts")
        .update({ deleted_at: null })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Restored");
      qc.invalidateQueries({ queryKey: ["coa", companyId] });
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Chart of Accounts</h1>
          <p className="text-sm text-muted-foreground">Manage your accounting structure</p>
        </div>
        {canEdit && (
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditing(null)}>
                <Plus className="h-4 w-4" /> New Account
              </Button>
            </DialogTrigger>
            <AccountDialog
              key={editing?.id ?? "new"}
              account={editing}
              accounts={accounts}
              companyId={companyId!}
              onClose={() => setOpen(false)}
            />
          </Dialog>
        )}
      </div>

      <div className="rounded-lg border bg-background p-3 sm:p-4">
        <DataToolbar
          search={search}
          onSearch={setSearch}
          exportName="chart-of-accounts"
          columns={[
            { header: "Code", accessor: (a: Account) => a.code },
            { header: "Name", accessor: (a) => a.name },
            { header: "Class", accessor: (a) => a.account_class },
            { header: "Balance", accessor: (a) => a.normal_balance },
            { header: "Currency", accessor: (a) => a.currency_code },
            { header: "Active", accessor: (a) => (a.is_active ? "Yes" : "No") },
          ]}
          rows={filtered}
          filters={
            <>
              <Select value={classFilter} onValueChange={setClassFilter}>
                <SelectTrigger className="w-[170px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All classes</SelectItem>
                  {CLASSES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={showDeleted} onCheckedChange={setShowDeleted} />
                Show archived
              </label>
            </>
          }
        />
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <button className="flex items-center gap-1" onClick={() => setSortKey("code")}>
                    Code <ArrowUpDown className="h-3 w-3" />
                  </button>
                </TableHead>
                <TableHead>
                  <button className="flex items-center gap-1" onClick={() => setSortKey("name")}>
                    Name <ArrowUpDown className="h-3 w-3" />
                  </button>
                </TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead>Currency</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground py-8">Loading...</TableCell></TableRow>
              ) : current.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground py-8">No accounts</TableCell></TableRow>
              ) : current.map((a) => (
                <TableRow key={a.id} className={a.deleted_at ? "opacity-50" : ""}>
                  <TableCell className="font-mono text-sm">{a.code}</TableCell>
                  <TableCell>
                    {a.is_group ? <strong>{a.name}</strong> : a.name}
                    {a.is_system && <Badge variant="secondary" className="ml-2 text-xs">system</Badge>}
                  </TableCell>
                  <TableCell className="text-xs">{a.account_class}</TableCell>
                  <TableCell className="text-xs">{a.normal_balance}</TableCell>
                  <TableCell className="text-xs">{a.currency_code}</TableCell>
                  <TableCell>
                    {a.deleted_at ? <Badge variant="outline">Archived</Badge>
                      : a.is_active ? <Badge>Active</Badge> : <Badge variant="secondary">Inactive</Badge>}
                  </TableCell>
                  <TableCell className="text-right">
                    {canEdit && !a.deleted_at && (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => { setEditing(a); setOpen(true); }}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => del.mutate(a.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                    {canEdit && a.deleted_at && (
                      <Button variant="ghost" size="icon" onClick={() => restore.mutate(a.id)}>
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <Controls />
      </div>
    </div>
  );
}

function AccountDialog({
  account, accounts, companyId, onClose,
}: { account: Account | null; accounts: Account[]; companyId: string; onClose: () => void }) {
  const qc = useQueryClient();
  const [code, setCode] = useState(account?.code ?? "");
  const [name, setName] = useState(account?.name ?? "");
  const [accountClass, setAccountClass] = useState(account?.account_class ?? "current_asset");
  const [normal, setNormal] = useState<"debit" | "credit">(account?.normal_balance ?? "debit");
  const [parentId, setParentId] = useState<string>(account?.parent_id ?? "none");
  const [currency, setCurrency] = useState(account?.currency_code ?? "USD");
  const [description, setDescription] = useState(account?.description ?? "");
  const [isGroup, setIsGroup] = useState(account?.is_group ?? false);
  const [isActive, setIsActive] = useState(account?.is_active ?? true);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const payload = {
      company_id: companyId,
      code: code.trim(),
      name: name.trim(),
      account_class: accountClass as Account["account_class"],
      normal_balance: normal,
      parent_id: parentId === "none" ? null : parentId,
      currency_code: currency,
      description: description || null,
      is_group: isGroup,
      is_active: isActive,
    } as never;
    const { error } = account
      ? await supabase.from("chart_of_accounts").update(payload).eq("id", account.id)
      : await supabase.from("chart_of_accounts").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(account ? "Updated" : "Created");
    qc.invalidateQueries({ queryKey: ["coa", companyId] });
    onClose();
  }

  return (
    <DialogContent className="max-w-lg">
      <DialogHeader><DialogTitle>{account ? "Edit Account" : "New Account"}</DialogTitle></DialogHeader>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Code</Label><Input value={code} onChange={(e) => setCode(e.target.value)} /></div>
          <div><Label>Currency</Label><Input value={currency} onChange={(e) => setCurrency(e.target.value.toUpperCase())} /></div>
        </div>
        <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Class</Label>
            <Select value={accountClass} onValueChange={setAccountClass}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CLASSES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Normal Balance</Label>
            <Select value={normal} onValueChange={(v) => setNormal(v as never)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="debit">Debit</SelectItem>
                <SelectItem value="credit">Credit</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <Label>Parent account</Label>
          <Select value={parentId} onValueChange={setParentId}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">— None (root) —</SelectItem>
              {accounts.filter((a) => a.is_group && a.id !== account?.id).map((a) => (
                <SelectItem key={a.id} value={a.id}>{a.code} — {a.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div><Label>Description</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} /></div>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm"><Switch checked={isGroup} onCheckedChange={setIsGroup} /> Group / header</label>
          <label className="flex items-center gap-2 text-sm"><Switch checked={isActive} onCheckedChange={setIsActive} /> Active</label>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={save} disabled={saving || !code || !name}>{saving ? "Saving..." : "Save"}</Button>
      </DialogFooter>
    </DialogContent>
  );
}
