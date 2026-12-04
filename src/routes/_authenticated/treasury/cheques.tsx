import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useActiveCompany } from "@/lib/active-company";
import { listCheques, saveCheque, changeChequeStatus } from "@/lib/treasury/cheques.functions";
import { CHEQUE_STATUS_COLOR } from "@/lib/treasury/config";
import { fmtMoney, useTreasuryAccountOptions, usePartnerOptions } from "@/lib/treasury/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { runOrQueue, queuedSaveMessage } from "@/lib/offline/outbox";
import { OUTBOX_KEYS } from "@/lib/offline/outbox-keys";
import { PendingSyncList } from "@/components/app-shell/PendingSyncList";

export const Route = createFileRoute("/_authenticated/treasury/cheques")({
  head: () => pageHead("Treasury \u00b7 Cheques | eKhata", "Treasury \u00b7 Cheques in eKhata: manage your business finances and daily operations."),

  component: ChequesPage,
});

const EMPTY = {
  id: undefined as string | undefined,
  direction: "issued" as "issued" | "received",
  cheque_no: "", account_id: null as string | null, partner_id: null as string | null,
  bank_name: "", amount: 0, currency_code: "USD",
  issue_date: new Date().toISOString().slice(0, 10), due_date: null as string | null,
  notes: "",
};

function ChequesPage() {
  const { companyId } = useActiveCompany();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<"all" | "issued" | "received">("all");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [form, setForm] = useState({ ...EMPTY });
  const [open, setOpen] = useState(false);
  const [deviceItemId, setDeviceItemId] = useState<string | undefined>();

  const q = useQuery({
    queryKey: ["cheques", companyId, filter, statusFilter],
    enabled: !!companyId,
    queryFn: () => listCheques({ data: {
      companyId: companyId!,
      direction: filter === "all" ? undefined : filter,
      status: statusFilter || undefined,
    } }),
  });
  const accounts = useTreasuryAccountOptions(companyId);
  const partners = usePartnerOptions(companyId);

  const save = useMutation({
    mutationFn: (vars: { data: typeof EMPTY & { companyId: string } }) =>
      runOrQueue(OUTBOX_KEYS.cheque, `Cheque ${vars.data.cheque_no} · ${vars.data.amount} ${vars.data.currency_code}`, vars.data, (d) => saveCheque({ data: d as typeof vars.data }), deviceItemId),
    onSuccess: (r) => { toast.success(r.queued ? queuedSaveMessage(r.item) : "Saved"); qc.invalidateQueries({ queryKey: ["cheques"] }); setOpen(false); setDeviceItemId(undefined); setForm({ ...EMPTY }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const change = useMutation({
    mutationFn: changeChequeStatus,
    onSuccess: () => { toast.success("Updated"); qc.invalidateQueries({ queryKey: ["cheques"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!companyId) return <div className="p-6 text-muted-foreground">Select a company first.</div>;

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Cheques</h1>
          <p className="text-sm text-muted-foreground">Issued and received cheque register.</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setForm({ ...EMPTY }); setDeviceItemId(undefined); } }}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />New cheque</Button></DialogTrigger>
          <DialogContent className="max-w-xl">
            <DialogHeader><DialogTitle>{form.id ? "Edit cheque" : "New cheque"}</DialogTitle></DialogHeader>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Direction</Label>
                <Select value={form.direction} onValueChange={(v) => setForm({ ...form, direction: v as any })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="issued">Issued (we paid)</SelectItem>
                    <SelectItem value="received">Received (from partner)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Cheque No</Label><Input value={form.cheque_no} onChange={(e) => setForm({ ...form, cheque_no: e.target.value })} /></div>
              <div className="space-y-1">
                <Label>Bank account</Label>
                <Select value={form.account_id ?? ""} onValueChange={(v) => setForm({ ...form, account_id: v || null })}>
                  <SelectTrigger><SelectValue placeholder="— none —" /></SelectTrigger>
                  <SelectContent>
                    {(accounts.data ?? []).map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Partner</Label>
                <Select value={form.partner_id ?? ""} onValueChange={(v) => setForm({ ...form, partner_id: v || null })}>
                  <SelectTrigger><SelectValue placeholder="— none —" /></SelectTrigger>
                  <SelectContent>
                    {(partners.data ?? []).map((p) => <SelectItem key={p.id} value={p.id}>{p.display_name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Bank name</Label><Input value={form.bank_name} onChange={(e) => setForm({ ...form, bank_name: e.target.value })} /></div>
              <div className="space-y-1"><Label>Amount</Label><Input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} /></div>
              <div className="space-y-1"><Label>Currency</Label><Input value={form.currency_code} onChange={(e) => setForm({ ...form, currency_code: e.target.value.toUpperCase().slice(0, 3) })} /></div>
              <div className="space-y-1"><Label>Issue date</Label><Input type="date" value={form.issue_date} onChange={(e) => setForm({ ...form, issue_date: e.target.value })} /></div>
              <div className="space-y-1"><Label>Due date</Label><Input type="date" value={form.due_date ?? ""} onChange={(e) => setForm({ ...form, due_date: e.target.value || null })} /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={() => save.mutate({ data: { companyId, ...form } })} disabled={save.isPending}>Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <PendingSyncList outboxKey={OUTBOX_KEYS.cheque} match={(i) => (i.data as { companyId?: string }).companyId === companyId} onEdit={(i) => {
        setForm({ ...EMPTY, ...(i.data as typeof EMPTY) });
        setDeviceItemId(i.id);
        setOpen(true);
      }} />
      <Card>
        <CardHeader className="flex flex-row items-center gap-3">
          <Select value={filter} onValueChange={(v) => setFilter(v as any)}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All directions</SelectItem>
              <SelectItem value="issued">Issued</SelectItem>
              <SelectItem value="received">Received</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter || "all"} onValueChange={(v) => setStatusFilter(v === "all" ? "" : v)}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="deposited">Deposited</SelectItem>
              <SelectItem value="cleared">Cleared</SelectItem>
              <SelectItem value="bounced">Bounced</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="returned">Returned</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>Cheque</TableHead><TableHead>Direction</TableHead>
              <TableHead>Partner</TableHead><TableHead>Bank</TableHead>
              <TableHead>Due</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Status</TableHead><TableHead className="w-10"></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {(q.data?.rows ?? []).map((c: any) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.cheque_no}</TableCell>
                  <TableCell>{c.direction}</TableCell>
                  <TableCell>{c.business_partners?.display_name ?? "—"}</TableCell>
                  <TableCell>{c.bank_name ?? c.treasury_accounts?.name ?? "—"}</TableCell>
                  <TableCell>{c.due_date ?? "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmtMoney(c.amount)} {c.currency_code}</TableCell>
                  <TableCell>
                    <span className={cn("inline-flex rounded-md px-2 py-0.5 text-xs font-medium", CHEQUE_STATUS_COLOR[c.status] ?? "")}>
                      {c.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {c.status === "pending" && (
                          <>
                            <DropdownMenuItem onClick={() => change.mutate({ data: { companyId, id: c.id, to: "deposited" } })}>Mark deposited</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => change.mutate({ data: { companyId, id: c.id, to: "cleared" } })}>Mark cleared</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => change.mutate({ data: { companyId, id: c.id, to: "cancelled" } })}>Cancel</DropdownMenuItem>
                          </>
                        )}
                        {c.status === "deposited" && (
                          <>
                            <DropdownMenuItem onClick={() => change.mutate({ data: { companyId, id: c.id, to: "cleared" } })}>Mark cleared</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => change.mutate({ data: { companyId, id: c.id, to: "bounced", reason: "Bounced" } })}>Mark bounced</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => change.mutate({ data: { companyId, id: c.id, to: "returned" } })}>Returned</DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {q.data?.rows.length === 0 && <TableRow><TableCell colSpan={8} className="text-muted-foreground">No cheques yet.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
