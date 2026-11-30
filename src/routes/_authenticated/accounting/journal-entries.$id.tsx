import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import {
  getJournal, submitJournal, approveJournal, rejectJournal,
  cancelJournal, postJournal, reverseJournal, deleteJournal,
} from "@/lib/accounting/journal-entries.functions";
import { useActiveCompany, canWriteAccounting } from "@/lib/active-company";
import { exportToExcel, exportToPdf, printTable, type ExportColumn } from "@/lib/export";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Printer, FileSpreadsheet, FileText, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/accounting/journal-entries/$id")({
  head: () => pageHead("Accounting \u00b7 Journal Entries \u00b7 Details | eKhata", "Accounting \u00b7 Journal Entries \u00b7 Details in eKhata: manage your business finances and daily operations."),

  component: JournalDetailPage,
});

function JournalDetailPage() {
  const { id } = Route.useParams();
  const { companyId, role } = useActiveCompany();
  const canEdit = canWriteAccounting(role);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const get = useServerFn(getJournal);

  const { data } = useQuery({
    queryKey: ["journal", id, companyId],
    enabled: !!companyId,
    queryFn: () => get({ data: { id, companyId: companyId! } }),
  });

  const submit = useServerFn(submitJournal);
  const approve = useServerFn(approveJournal);
  const reject = useServerFn(rejectJournal);
  const cancel = useServerFn(cancelJournal);
  const post = useServerFn(postJournal);
  const reverse = useServerFn(reverseJournal);

  const remove = useServerFn(deleteJournal);

  const refresh = () => qc.invalidateQueries({ queryKey: ["journal", id, companyId] });

  async function run(name: string, fn: () => Promise<unknown>) {
    try { await fn(); toast.success(name); refresh(); }
    catch (e) { toast.error((e as Error).message); }
  }

  const { data: accountMap = {} } = useQuery({
    queryKey: ["account-map", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data } = await supabase.from("chart_of_accounts").select("id, code, name").eq("company_id", companyId!);
      const m: Record<string, { code: string; name: string }> = {};
      (data ?? []).forEach((a) => { m[a.id] = { code: a.code, name: a.name }; });
      return m;
    },
  });

  if (!data) return <div className="text-sm text-muted-foreground">Loading...</div>;
  const { header, lines } = data;

  const isDraft = header.status === "draft" || header.status === "rejected";
  const isPending = header.status === "pending";
  const isApproved = header.status === "approved";
  const isPosted = header.status === "posted";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold font-mono">{header.voucher_number}</h1>
          <p className="text-sm text-muted-foreground">{header.voucher_type} · {header.posting_date}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge>{header.status}</Badge>
          <Button variant="outline" onClick={() => navigate({ to: "/accounting/journal-entries" })}>Back</Button>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Details</CardTitle></CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2 text-sm">
          <div><span className="text-muted-foreground">Reference</span><div>{header.reference_number ?? "—"}</div></div>
          <div><span className="text-muted-foreground">Module</span><div>{header.reference_module ?? "—"}</div></div>
          <div><span className="text-muted-foreground">Currency</span><div>{header.currency_code}</div></div>
          <div><span className="text-muted-foreground">Totals</span><div className="tabular-nums">Dr {Number(header.total_debit).toFixed(2)} · Cr {Number(header.total_credit).toFixed(2)}</div></div>
          <div className="sm:col-span-2"><span className="text-muted-foreground">Narration</span><div>{header.narration ?? "—"}</div></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Lines</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>#</TableHead><TableHead>Account</TableHead><TableHead>Description</TableHead>
              <TableHead className="text-right">Debit</TableHead><TableHead className="text-right">Credit</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {lines.map((l) => (
                <TableRow key={l.id}>
                  <TableCell>{l.line_no}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {accountMap[l.account_id]?.code ?? "?"} — {accountMap[l.account_id]?.name ?? ""}
                  </TableCell>
                  <TableCell className="text-xs">{l.description ?? "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">{Number(l.debit).toFixed(2)}</TableCell>
                  <TableCell className="text-right tabular-nums">{Number(l.credit).toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {(() => {
        type ExportRow = { line_no: number; account: string; description: string; debit: string; credit: string };
        const cols: ExportColumn<ExportRow>[] = [
          { header: "#", accessor: (r) => r.line_no },
          { header: "Account", accessor: (r) => r.account },
          { header: "Description", accessor: (r) => r.description },
          { header: "Debit", accessor: (r) => r.debit },
          { header: "Credit", accessor: (r) => r.credit },
        ];
        const exportRows: ExportRow[] = lines.map((l) => ({
          line_no: l.line_no,
          account: `${accountMap[l.account_id]?.code ?? "?"} — ${accountMap[l.account_id]?.name ?? ""}`,
          description: l.description ?? "",
          debit: Number(l.debit).toFixed(2),
          credit: Number(l.credit).toFixed(2),
        }));
        const title = `Journal ${header.voucher_number}`;
        return (
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => printTable(title, cols, exportRows)}>
              <Printer className="h-4 w-4 mr-1" /> Print
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportToPdf(title, cols, exportRows)}>
              <FileText className="h-4 w-4 mr-1" /> PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportToExcel(title, cols, exportRows)}>
              <FileSpreadsheet className="h-4 w-4 mr-1" /> Excel
            </Button>
            {canEdit && <>
              {isDraft && <Button variant="outline" onClick={() => run("Submitted for approval", () => submit({ data: { id, companyId: companyId! } }))}>Submit</Button>}
              {isPending && <Button variant="outline" onClick={() => run("Rejected", () => reject({ data: { id, companyId: companyId! } }))}>Reject</Button>}
              {(isPending || isDraft) && <Button variant="outline" onClick={() => run("Approved", () => approve({ data: { id, companyId: companyId! } }))}>Approve</Button>}
              {(isDraft || isPending || isApproved) && <Button variant="outline" onClick={() => run("Cancelled", () => cancel({ data: { id, companyId: companyId! } }))}>Cancel</Button>}
              {(isApproved || isDraft || isPending) && <Button onClick={() => run("Posted", () => post({ data: { id, companyId: companyId! } }))}>Post</Button>}
              {isPosted && <ReverseDialog onSubmit={(date, narration) => run("Reversed", () => reverse({ data: { id, companyId: companyId!, posting_date: date, narration } }))} />}
              {(header.status === "draft" || header.status === "rejected" || header.status === "cancelled") && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm"><Trash2 className="h-4 w-4 mr-1" />Delete</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this journal entry?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This soft-deletes the entry ({header.voucher_number}). Posted entries cannot be deleted — reverse them instead.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={async () => {
                        await run("Deleted", () => remove({ data: { id, companyId: companyId! } }));
                        navigate({ to: "/accounting/journal-entries" });
                      }}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </>}
          </div>
        );
      })()}
    </div>
  );
}

function ReverseDialog({ onSubmit }: { onSubmit: (date: string, narration?: string) => void }) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [narration, setNarration] = useState("");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="destructive">Reverse</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Reverse this posted entry</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Posting date</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div><Label>Narration</Label><Input value={narration} onChange={(e) => setNarration(e.target.value)} placeholder="Optional" /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={() => { onSubmit(date, narration || undefined); setOpen(false); }}>Reverse</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
