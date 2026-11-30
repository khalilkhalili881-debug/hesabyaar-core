import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  getRecurringJournal, generateRecurringNow, deleteRecurringJournal, setRecurringStatus,
} from "@/lib/accounting/recurring-journals.functions";
import { useActiveCompany, canWriteAccounting } from "@/lib/active-company";
import {
  RecurringJournalEditor, type EditorHeader, type EditorLine,
} from "@/components/accounting/RecurringJournalEditor";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { Zap, Play, Pause, XCircle, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/accounting/recurring-journals/$id")({
  head: () => pageHead("Accounting \u00b7 Recurring Journals \u00b7 Details | eKhata", "Accounting \u00b7 Recurring Journals \u00b7 Details in eKhata: manage your business finances and daily operations."),

  component: EditRecurringJournalPage,
});

function EditRecurringJournalPage() {
  const { id } = useParams({ from: "/_authenticated/accounting/recurring-journals/$id" });
  const { companyId, role } = useActiveCompany();
  const canEdit = canWriteAccounting(role);
  const qc = useQueryClient();
  const navigate = useNavigate();

  const getFn = useServerFn(getRecurringJournal);
  const genOne = useServerFn(generateRecurringNow);
  const del = useServerFn(deleteRecurringJournal);
  const setStatusFn = useServerFn(setRecurringStatus);

  const { data, isLoading } = useQuery({
    queryKey: ["recurring-journal", id, companyId],
    enabled: !!companyId && !!id,
    queryFn: () => getFn({ data: { id, companyId: companyId! } }),
  });

  if (isLoading || !data) return <div className="text-sm text-muted-foreground">Loading...</div>;

  const h = data.header;
  const initialHeader: EditorHeader = {
    id: h.id,
    name: h.name,
    description: h.description ?? "",
    voucher_type: h.voucher_type as never,
    currency_code: h.currency_code,
    frequency: h.frequency as never,
    interval_count: h.interval_count,
    start_date: h.start_date,
    end_date: h.end_date ?? "",
    next_run_date: h.next_run_date,
    auto_post: h.auto_post,
    require_approval: h.require_approval,
    max_occurrences: h.max_occurrences?.toString() ?? "",
    narration_template: h.narration_template ?? "",
    reference_prefix: h.reference_prefix ?? "",
  };
  const initialLines: EditorLine[] = data.lines.map((l) => ({
    account_id: l.account_id,
    debit: Number(l.debit),
    credit: Number(l.credit),
    currency_code: l.currency_code,
    exchange_rate: Number(l.exchange_rate),
    description: l.description ?? "",
  }));

  async function action(fn: () => Promise<unknown>, msg: string) {
    try { await fn(); toast.success(msg); qc.invalidateQueries({ queryKey: ["recurring-journal", id] }); qc.invalidateQueries({ queryKey: ["recurring-journals", companyId] }); }
    catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            {h.name} <Badge variant="outline">{h.status}</Badge>
          </h1>
          <p className="text-sm text-muted-foreground">
            Next run {h.next_run_date} • generated {h.occurrences_generated}{h.max_occurrences ? `/${h.max_occurrences}` : ""}
          </p>
        </div>
        {canEdit && (
          <div className="flex gap-2">
            {h.status === "active" && (
              <Button variant="outline" onClick={() => action(() => genOne({ data: { id, companyId: companyId! } }), "Generated journal")}>
                <Zap className="h-4 w-4" /> Generate now
              </Button>
            )}
            {h.status === "draft" && (
              <Button variant="outline" onClick={() => action(() => setStatusFn({ data: { id, companyId: companyId!, status: "active" } }), "Activated")}>
                <Play className="h-4 w-4" /> Activate
              </Button>
            )}
            {h.status === "active" && (
              <Button variant="outline" onClick={() => action(() => setStatusFn({ data: { id, companyId: companyId!, status: "paused" } }), "Paused")}>
                <Pause className="h-4 w-4" /> Pause
              </Button>
            )}
            {h.status === "paused" && (
              <Button variant="outline" onClick={() => action(() => setStatusFn({ data: { id, companyId: companyId!, status: "active" } }), "Resumed")}>
                <Play className="h-4 w-4" /> Resume
              </Button>
            )}
            {(h.status === "draft" || h.status === "active" || h.status === "paused") && (
              <Button variant="outline" onClick={() => action(() => setStatusFn({ data: { id, companyId: companyId!, status: "cancelled" } }), "Cancelled")}>
                <XCircle className="h-4 w-4" /> Cancel
              </Button>
            )}
            {(h.status === "draft" || h.status === "cancelled") && (
              <Button variant="destructive" onClick={async () => {
                if (!confirm("Delete this schedule?")) return;
                await action(async () => { await del({ data: { id, companyId: companyId! } }); navigate({ to: "/accounting/recurring-journals" }); }, "Deleted");
              }}>
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            )}
          </div>
        )}
      </div>

      <RecurringJournalEditor mode="edit" initialHeader={initialHeader} initialLines={initialLines} />

      <Card>
        <CardHeader><CardTitle>Generation history</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>Run date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Journal</TableHead>
              <TableHead>Error</TableHead>
              <TableHead>Created</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {data.runs.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-6 text-sm text-muted-foreground">No runs yet</TableCell></TableRow>
              ) : data.runs.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>{r.run_date}</TableCell>
                  <TableCell>
                    <Badge variant={r.status === "generated" ? "default" : r.status === "failed" ? "destructive" : "outline"}>{r.status}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {r.journal_id ? (
                      <Link to="/accounting/journal-entries/$id" params={{ id: r.journal_id }} className="hover:underline">
                        {r.journal_id.slice(0, 8)}
                      </Link>
                    ) : "—"}
                  </TableCell>
                  <TableCell className="text-xs text-destructive">{r.error ?? ""}</TableCell>
                  <TableCell className="text-xs">{new Date(r.created_at).toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
