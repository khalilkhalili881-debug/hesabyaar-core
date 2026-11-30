import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useActiveCompany } from "@/lib/active-company";
import { listTreasuryAccounts, saveTreasuryAccount, archiveTreasuryAccount } from "@/lib/treasury/treasury.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";
import { fmtMoney } from "@/lib/treasury/hooks";

export const Route = createFileRoute("/_authenticated/treasury/accounts")({
  head: () => pageHead("Treasury \u00b7 Accounts | eKhata", "Treasury \u00b7 Accounts in eKhata: manage your business finances and daily operations."),

  component: AccountsPage,
});

const EMPTY = {
  id: undefined as string | undefined,
  name: "", code: "", account_type: "cash" as const,
  currency_code: "USD", opening_balance: 0, is_active: true,
  bank_name: "", bank_branch: "", account_number: "", iban: "", swift: "",
  gl_account_id: null as string | null, branch_id: null as string | null, notes: "",
};

function AccountsPage() {
  const { companyId } = useActiveCompany();
  const qc = useQueryClient();
  const [form, setForm] = useState({ ...EMPTY });
  const [open, setOpen] = useState(false);

  const q = useQuery({
    queryKey: ["treasury-accounts", companyId],
    enabled: !!companyId,
    queryFn: () => listTreasuryAccounts({ data: { companyId: companyId! } }),
  });

  const save = useMutation({
    mutationFn: saveTreasuryAccount,
    onSuccess: () => { toast.success("Saved"); qc.invalidateQueries({ queryKey: ["treasury-accounts"] }); setOpen(false); setForm({ ...EMPTY }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const archive = useMutation({
    mutationFn: archiveTreasuryAccount,
    onSuccess: () => { toast.success("Archived"); qc.invalidateQueries({ queryKey: ["treasury-accounts"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = useMemo(() => q.data ?? [], [q.data]);
  if (!companyId) return <div className="p-6 text-muted-foreground">Select a company first.</div>;

  const editRow = (r: any) => {
    setForm({
      id: r.id, name: r.name, code: r.code ?? "", account_type: r.account_type,
      currency_code: r.currency_code, opening_balance: Number(r.opening_balance ?? 0), is_active: r.is_active,
      bank_name: r.bank_name ?? "", bank_branch: r.bank_branch ?? "",
      account_number: r.account_number ?? "", iban: r.iban ?? "", swift: r.swift ?? "",
      gl_account_id: r.gl_account_id ?? null, branch_id: r.branch_id ?? null, notes: r.notes ?? "",
    });
    setOpen(true);
  };

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Treasury Accounts</h1>
          <p className="text-sm text-muted-foreground">Cash, petty cash, and bank accounts. <Link to="/accounting/posting-rules" className="underline">Configure posting rules</Link> before posting transactions.</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setForm({ ...EMPTY }); }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />New account</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>{form.id ? "Edit account" : "New account"}</DialogTitle></DialogHeader>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="space-y-1"><Label>Code</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
              <div className="space-y-1">
                <Label>Type</Label>
                <Select value={form.account_type} onValueChange={(v) => setForm({ ...form, account_type: v as any })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="petty_cash">Petty Cash</SelectItem>
                    <SelectItem value="bank_current">Bank — Current</SelectItem>
                    <SelectItem value="bank_savings">Bank — Savings</SelectItem>
                    <SelectItem value="bank_fx">Bank — Foreign Currency</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Currency</Label><Input value={form.currency_code} onChange={(e) => setForm({ ...form, currency_code: e.target.value.toUpperCase().slice(0, 3) })} /></div>
              <div className="space-y-1"><Label>Opening balance</Label><Input type="number" step="0.01" value={form.opening_balance} onChange={(e) => setForm({ ...form, opening_balance: Number(e.target.value) })} /></div>
              <div className="space-y-1"><Label>Bank name</Label><Input value={form.bank_name} onChange={(e) => setForm({ ...form, bank_name: e.target.value })} /></div>
              <div className="space-y-1"><Label>Bank branch</Label><Input value={form.bank_branch} onChange={(e) => setForm({ ...form, bank_branch: e.target.value })} /></div>
              <div className="space-y-1"><Label>Account number</Label><Input value={form.account_number} onChange={(e) => setForm({ ...form, account_number: e.target.value })} /></div>
              <div className="space-y-1"><Label>IBAN</Label><Input value={form.iban} onChange={(e) => setForm({ ...form, iban: e.target.value })} /></div>
              <div className="space-y-1"><Label>SWIFT / BIC</Label><Input value={form.swift} onChange={(e) => setForm({ ...form, swift: e.target.value })} /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={() => save.mutate({ data: { companyId, ...form, code: form.code || null } })} disabled={save.isPending}>Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader><CardTitle>Accounts</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead><TableHead>Type</TableHead>
                <TableHead>Currency</TableHead>
                <TableHead className="text-right">Opening</TableHead>
                <TableHead>Bank</TableHead>
                <TableHead>Account #</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {q.isLoading && <TableRow><TableCell colSpan={7}>Loading...</TableCell></TableRow>}
              {rows.map((r: any) => (
                <TableRow key={r.id} className="cursor-pointer" onClick={() => editRow(r)}>
                  <TableCell className="font-medium">{r.name}{r.code ? ` (${r.code})` : ""}</TableCell>
                  <TableCell>{r.account_type}</TableCell>
                  <TableCell>{r.currency_code}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmtMoney(r.opening_balance)}</TableCell>
                  <TableCell>{r.bank_name ?? "—"}</TableCell>
                  <TableCell>{r.account_number ?? "—"}</TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Button size="icon" variant="ghost" onClick={() => archive.mutate({ data: { companyId, id: r.id } })}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!q.isLoading && rows.length === 0 && (
                <TableRow><TableCell colSpan={7} className="text-muted-foreground">No accounts yet. Create one to get started.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
