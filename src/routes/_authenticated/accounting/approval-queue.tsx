import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  listJournals, approveJournal, rejectJournal,
} from "@/lib/accounting/journal-entries.functions";
import { useActiveCompany, canWriteAccounting } from "@/lib/active-company";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/accounting/approval-queue")({
  head: () => pageHead("Accounting \u00b7 Approval Queue | eKhata", "Accounting \u00b7 Approval Queue in eKhata: manage your business finances and daily operations."),

  component: ApprovalQueuePage,
});

function ApprovalQueuePage() {
  const { companyId, role } = useActiveCompany();
  const canEdit = canWriteAccounting(role);
  const qc = useQueryClient();
  const list = useServerFn(listJournals);
  const approve = useServerFn(approveJournal);
  const reject = useServerFn(rejectJournal);

  const { data } = useQuery({
    queryKey: ["approval-queue", companyId],
    enabled: !!companyId,
    queryFn: () => list({ data: { companyId: companyId!, status: "pending", limit: 200, offset: 0 } }),
  });
  const rows = data?.rows ?? [];

  async function act(name: string, fn: () => Promise<unknown>) {
    try { await fn(); toast.success(name);
      qc.invalidateQueries({ queryKey: ["approval-queue", companyId] });
    } catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Approval Queue</h1>
        <p className="text-sm text-muted-foreground">Entries waiting for accountant or admin approval</p>
      </div>
      <div className="rounded-lg border bg-background p-3 sm:p-4">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Voucher</TableHead><TableHead>Date</TableHead>
            <TableHead>Type</TableHead><TableHead className="text-right">Amount</TableHead>
            <TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">Queue is empty</TableCell></TableRow>
            ) : rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono">
                  <Link to="/accounting/journal-entries/$id" params={{ id: r.id }} className="hover:underline">{r.voucher_number}</Link>
                </TableCell>
                <TableCell>{r.posting_date}</TableCell>
                <TableCell className="text-xs">{r.voucher_type}</TableCell>
                <TableCell className="text-right tabular-nums">{Number(r.total_debit).toFixed(2)}</TableCell>
                <TableCell><Badge variant="secondary">{r.status}</Badge></TableCell>
                <TableCell className="text-right space-x-1">
                  {canEdit && <>
                    <Button size="sm" variant="outline" onClick={() => act("Rejected", () => reject({ data: { id: r.id, companyId: companyId! } }))}>Reject</Button>
                    <Button size="sm" onClick={() => act("Approved", () => approve({ data: { id: r.id, companyId: companyId! } }))}>Approve</Button>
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
