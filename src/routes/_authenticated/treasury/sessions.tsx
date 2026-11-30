import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useActiveCompany } from "@/lib/active-company";
import { listCashSessions, openCashSession, closeCashSession } from "@/lib/treasury/sessions.functions";
import { useTreasuryAccountOptions, fmtMoney } from "@/lib/treasury/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/treasury/sessions")({
  head: () => pageHead("Treasury \u00b7 Sessions | eKhata", "Treasury \u00b7 Sessions in eKhata: manage your business finances and daily operations."),

  component: SessionsPage,
});

function SessionsPage() {
  const { companyId } = useActiveCompany();
  const qc = useQueryClient();
  const accounts = useTreasuryAccountOptions(companyId);
  const cashAccounts = (accounts.data ?? []).filter((a) => a.account_type === "cash" || a.account_type === "petty_cash");
  const [openForm, setOpenForm] = useState({ account_id: "", opening_amount: 0, notes: "" });
  const [closeForm, setCloseForm] = useState<{ id: string; closing_amount: number; counted_amount: number; notes: string } | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const q = useQuery({
    queryKey: ["cash-sessions", companyId], enabled: !!companyId,
    queryFn: () => listCashSessions({ data: { companyId: companyId! } }),
  });

  const open = useMutation({
    mutationFn: openCashSession,
    onSuccess: () => { toast.success("Session opened"); qc.invalidateQueries({ queryKey: ["cash-sessions"] }); setDialogOpen(false); setOpenForm({ account_id: "", opening_amount: 0, notes: "" }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const close = useMutation({
    mutationFn: closeCashSession,
    onSuccess: () => { toast.success("Session closed"); qc.invalidateQueries({ queryKey: ["cash-sessions"] }); setCloseForm(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!companyId) return <div className="p-6 text-muted-foreground">Select a company first.</div>;

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Cash Sessions</h1>
          <p className="text-sm text-muted-foreground">Open a session, close it with a count, and record the variance.</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Open session</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Open cash session</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>Cash account</Label>
                <Select value={openForm.account_id} onValueChange={(v) => setOpenForm({ ...openForm, account_id: v })}>
                  <SelectTrigger><SelectValue placeholder="Choose account" /></SelectTrigger>
                  <SelectContent>
                    {cashAccounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Opening amount</Label><Input type="number" step="0.01" value={openForm.opening_amount} onChange={(e) => setOpenForm({ ...openForm, opening_amount: Number(e.target.value) })} /></div>
              <div className="space-y-1"><Label>Notes</Label><Input value={openForm.notes} onChange={(e) => setOpenForm({ ...openForm, notes: e.target.value })} /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button disabled={!openForm.account_id || open.isPending} onClick={() => open.mutate({ data: { companyId, ...openForm } })}>Open</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader><CardTitle>Sessions</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>Account</TableHead><TableHead>Opened</TableHead>
              <TableHead className="text-right">Opening</TableHead>
              <TableHead className="text-right">Closing</TableHead>
              <TableHead className="text-right">Counted</TableHead>
              <TableHead className="text-right">Variance</TableHead>
              <TableHead>Status</TableHead><TableHead className="w-24"></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {(q.data ?? []).map((s: any) => (
                <TableRow key={s.id}>
                  <TableCell>{s.treasury_accounts?.name ?? "—"}</TableCell>
                  <TableCell>{new Date(s.opened_at).toLocaleString()}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmtMoney(s.opening_amount)}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.closing_amount != null ? fmtMoney(s.closing_amount) : "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.counted_amount != null ? fmtMoney(s.counted_amount) : "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmtMoney(s.variance)}</TableCell>
                  <TableCell>{s.status}</TableCell>
                  <TableCell>
                    {s.status === "open" && (
                      <Button size="sm" variant="outline" onClick={() => setCloseForm({ id: s.id, closing_amount: Number(s.opening_amount ?? 0), counted_amount: Number(s.opening_amount ?? 0), notes: "" })}>Close</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {q.data?.length === 0 && <TableRow><TableCell colSpan={8} className="text-muted-foreground">No sessions yet.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!closeForm} onOpenChange={(v) => { if (!v) setCloseForm(null); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Close cash session</DialogTitle></DialogHeader>
          {closeForm && (
            <div className="space-y-3">
              <div className="space-y-1"><Label>Closing amount (expected)</Label><Input type="number" step="0.01" value={closeForm.closing_amount} onChange={(e) => setCloseForm({ ...closeForm, closing_amount: Number(e.target.value) })} /></div>
              <div className="space-y-1"><Label>Counted amount (actual)</Label><Input type="number" step="0.01" value={closeForm.counted_amount} onChange={(e) => setCloseForm({ ...closeForm, counted_amount: Number(e.target.value) })} /></div>
              <div className="text-sm">Variance: <b>{fmtMoney(closeForm.counted_amount - closeForm.closing_amount)}</b></div>
              <div className="space-y-1"><Label>Notes</Label><Input value={closeForm.notes} onChange={(e) => setCloseForm({ ...closeForm, notes: e.target.value })} /></div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setCloseForm(null)}>Cancel</Button>
                <Button onClick={() => close.mutate({ data: { companyId, ...closeForm } })} disabled={close.isPending}>Close session</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
