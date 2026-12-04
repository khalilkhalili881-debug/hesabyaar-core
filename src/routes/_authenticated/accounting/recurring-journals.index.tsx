import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  listRecurringJournals, setRecurringStatus, generateDueRecurring, generateRecurringNow,
} from "@/lib/accounting/recurring-journals.functions";
import { useActiveCompany, canWriteAccounting } from "@/lib/active-company";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { DataToolbar } from "@/components/data-toolbar";
import { Plus, Play, Pause, XCircle, Zap, Rocket } from "lucide-react";
import { toast } from "sonner";
import { PendingSyncList } from "@/components/app-shell/PendingSyncList";
import { OUTBOX_KEYS } from "@/lib/offline/outbox-keys";

export const Route = createFileRoute("/_authenticated/accounting/recurring-journals/")({
  head: () => pageHead("Accounting \u00b7 Recurring Journals | eKhata", "Accounting \u00b7 Recurring Journals in eKhata: manage your business finances and daily operations."),

  component: RecurringJournalsPage,
});

const STATUSES = ["draft","active","paused","cancelled","completed"] as const;
const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  draft: "outline", active: "default", paused: "secondary",
  cancelled: "destructive", completed: "secondary",
};

function RecurringJournalsPage() {
  const { companyId, role } = useActiveCompany();
  const canEdit = canWriteAccounting(role);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");

  const fetcher = useServerFn(listRecurringJournals);
  const setStatusFn = useServerFn(setRecurringStatus);
  const genDue = useServerFn(generateDueRecurring);
  const genOne = useServerFn(generateRecurringNow);

  const { data, isLoading } = useQuery({
    queryKey: ["recurring-journals", companyId, status, search],
    enabled: !!companyId,
    queryFn: () => fetcher({ data: {
      companyId: companyId!,
      status: status === "all" ? undefined : status,
      search: search || undefined,
      limit: 200, offset: 0,
    } }),
  });

  const rows = data?.rows ?? [];

  async function changeStatus(id: string, next: "active" | "paused" | "cancelled") {
    try {
      await setStatusFn({ data: { id, companyId: companyId!, status: next } });
      toast.success(`Schedule ${next}`);
      qc.invalidateQueries({ queryKey: ["recurring-journals", companyId] });
    } catch (e) { toast.error((e as Error).message); }
  }

  async function runOne(id: string) {
    try {
      const r = await genOne({ data: { id, companyId: companyId! } });
      toast.success(`Generated journal ${r.journal_id.slice(0, 8)}`);
      qc.invalidateQueries({ queryKey: ["recurring-journals", companyId] });
    } catch (e) { toast.error((e as Error).message); }
  }

  async function runAllDue() {
    try {
      const r = await genDue({ data: { companyId: companyId! } });
      toast.success(`Generated ${r.generated} journal(s)`);
      qc.invalidateQueries({ queryKey: ["recurring-journals", companyId] });
    } catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Recurring Journals</h1>
          <p className="text-sm text-muted-foreground">Templates that auto-generate journal entries on schedule</p>
        </div>
        <div className="flex gap-2">
          {canEdit && (
            <Button variant="outline" onClick={runAllDue}>
              <Rocket className="h-4 w-4" /> Run all due
            </Button>
          )}
          {canEdit && (
            <Link to="/accounting/recurring-journals/new">
              <Button><Plus className="h-4 w-4" /> New Schedule</Button>
            </Link>
          )}
        </div>
      </div>

      <PendingSyncList outboxKey={OUTBOX_KEYS.recurringJournal} match={(i) => (i.data as { companyId?: string }).companyId === companyId} />
      <PendingSyncList outboxKey={OUTBOX_KEYS.recurringUpdate} match={(i) => (i.data as { companyId?: string }).companyId === companyId} />
      <div className="rounded-lg border bg-background p-3 sm:p-4">
        <DataToolbar
          search={search} onSearch={setSearch}
          exportName="recurring-journals"
          columns={[
            { header: "Name", accessor: (r: typeof rows[number]) => r.name },
            { header: "Frequency", accessor: (r) => r.frequency },
            { header: "Next run", accessor: (r) => r.next_run_date },
            { header: "Status", accessor: (r) => r.status },
            { header: "Generated", accessor: (r) => r.occurrences_generated },
          ]}
          rows={rows}
          filters={
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          }
        />
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Frequency</TableHead>
              <TableHead>Next run</TableHead>
              <TableHead>End</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Generated</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-sm text-muted-foreground">Loading...</TableCell></TableRow>
              ) : rows.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-sm text-muted-foreground">No recurring schedules</TableCell></TableRow>
              ) : rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <Link to="/accounting/recurring-journals/$id" params={{ id: r.id }} className="font-medium hover:underline">
                      {r.name}
                    </Link>
                    {r.description && <div className="text-xs text-muted-foreground">{r.description}</div>}
                  </TableCell>
                  <TableCell className="text-xs">{r.frequency} × {r.interval_count}</TableCell>
                  <TableCell>{r.next_run_date}</TableCell>
                  <TableCell>{r.end_date ?? "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">{Number(r.total_debit).toFixed(2)} {r.currency_code}</TableCell>
                  <TableCell>{r.occurrences_generated}{r.max_occurrences ? `/${r.max_occurrences}` : ""}</TableCell>
                  <TableCell><Badge variant={STATUS_VARIANT[r.status] ?? "outline"}>{r.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    {canEdit && (
                      <div className="flex justify-end gap-1">
                        {r.status === "draft" && (
                          <Button size="sm" variant="ghost" onClick={() => changeStatus(r.id, "active")}>
                            <Play className="h-4 w-4" />
                          </Button>
                        )}
                        {r.status === "active" && (
                          <>
                            <Button size="sm" variant="ghost" onClick={() => runOne(r.id)} title="Generate now">
                              <Zap className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => changeStatus(r.id, "paused")}>
                              <Pause className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        {r.status === "paused" && (
                          <Button size="sm" variant="ghost" onClick={() => changeStatus(r.id, "active")}>
                            <Play className="h-4 w-4" />
                          </Button>
                        )}
                        {(r.status === "draft" || r.status === "active" || r.status === "paused") && (
                          <Button size="sm" variant="ghost" onClick={() => changeStatus(r.id, "cancelled")}>
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
