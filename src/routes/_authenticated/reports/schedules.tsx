import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  listSchedules, createSchedule, updateScheduleStatus, deleteSchedule, runScheduleNow,
} from "@/lib/reports/schedules.functions";
import { useActiveCompany } from "@/lib/active-company";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Play, Pause, Trash2, RefreshCw, Plus, X } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports/schedules")({
  head: () => pageHead("Reports \u00b7 Schedules | eKhata", "Reports \u00b7 Schedules in eKhata: manage your business finances and daily operations."),
 component: SchedulesPage });

const REPORT_KEYS = [
  "cfo-dashboard","pnl","balance-sheet","trial-balance","cash-flow",
  "analytics","aging","ledger","budget-vs-actual","forecast-vs-actual",
  "equity-changes","treasury-position","bank-reconciliation",
  "inventory-valuation","expense-summary","tax-summary",
] as const;
const FREQS = ["daily","weekly","monthly","quarterly","yearly"] as const;

function SchedulesPage() {
  const { companyId } = useActiveCompany();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [reportKey, setReportKey] = useState<string>(REPORT_KEYS[0]);
  const [freq, setFreq] = useState<(typeof FREQS)[number]>("monthly");
  const [recipients, setRecipients] = useState("");

  const listFn = useServerFn(listSchedules);
  const q = useQuery({
    queryKey: ["schedules", companyId],
    enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId! } }),
  });

  const createFn = useServerFn(createSchedule);
  const create = useMutation({
    mutationFn: () => createFn({ data: {
      companyId: companyId!, name, reportKey, frequency: freq,
      recipients: recipients.split(",").map((s) => s.trim()).filter(Boolean),
      params: {},
    } }),
    onSuccess: () => {
      toast.success("Schedule created");
      setShowForm(false); setName(""); setRecipients("");
      qc.invalidateQueries({ queryKey: ["schedules"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });

  const statusFn = useServerFn(updateScheduleStatus);
  const setStatus = useMutation({
    mutationFn: (v: { id: string; status: "active"|"paused"|"cancelled" }) =>
      statusFn({ data: { companyId: companyId!, id: v.id, status: v.status } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["schedules"] }),
  });

  const delFn = useServerFn(deleteSchedule);
  const del = useMutation({
    mutationFn: (id: string) => delFn({ data: { companyId: companyId!, id } }),
    onSuccess: () => {
      toast.success("Schedule removed");
      qc.invalidateQueries({ queryKey: ["schedules"] });
    },
  });

  const runFn = useServerFn(runScheduleNow);
  const runNow = useMutation({
    mutationFn: (id: string) => runFn({ data: { companyId: companyId!, id } }),
    onSuccess: () => {
      toast.success("Report executed");
      qc.invalidateQueries({ queryKey: ["schedules"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });

  const rows: any[] = (q.data as any[]) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Report Schedules</h1>
          <p className="text-sm text-muted-foreground">
            Define daily, weekly, monthly, quarterly, and yearly report runs. Delivery is not enabled yet — schedules track execution history and next run date.
          </p>
        </div>
        <Button size="sm" onClick={() => setShowForm(true)}><Plus className="h-4 w-4" /> New schedule</Button>
      </div>

      {showForm && (
        <div className="rounded-lg border bg-background p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium">New schedule</div>
            <Button size="sm" variant="ghost" onClick={() => setShowForm(false)}><X className="h-4 w-4" /></Button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label className="text-xs text-muted-foreground">Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Monthly P&L for CFO" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Report</label>
              <Select value={reportKey} onValueChange={setReportKey}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {REPORT_KEYS.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Frequency</label>
              <Select value={freq} onValueChange={(v) => setFreq(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FREQS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Recipients (emails, comma separated)</label>
              <Input value={recipients} onChange={(e) => setRecipients(e.target.value)} placeholder="cfo@company.com, ceo@company.com" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button size="sm" disabled={!name || create.isPending} onClick={() => create.mutate()}>{create.isPending ? "Saving…" : "Create"}</Button>
          </div>
        </div>
      )}

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Report</TableHead>
            <TableHead>Frequency</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Next run</TableHead>
            <TableHead>Last run</TableHead>
            <TableHead>Recipients</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {q.isLoading ? (
              <TableRow><TableCell colSpan={8} className="text-center py-6 text-sm text-muted-foreground">Loading…</TableCell></TableRow>
            ) : rows.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="text-center py-6 text-sm text-muted-foreground">No schedules yet.</TableCell></TableRow>
            ) : rows.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell><Badge variant="outline">{s.report_key}</Badge></TableCell>
                <TableCell className="text-xs">{s.frequency}</TableCell>
                <TableCell>
                  <Badge variant={s.status === "active" ? "default" : "outline"}>{s.status}</Badge>
                </TableCell>
                <TableCell className="text-xs">{s.next_run_at ? new Date(s.next_run_at).toLocaleString() : "—"}</TableCell>
                <TableCell className="text-xs">{s.last_run_at ? new Date(s.last_run_at).toLocaleString() : "—"}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{(s.recipients ?? []).join(", ") || "—"}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    {s.status === "active" ? (
                      <>
                        <Button size="sm" variant="ghost" onClick={() => runNow.mutate(s.id)} title="Run now">
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setStatus.mutate({ id: s.id, status: "paused" })} title="Pause">
                          <Pause className="h-4 w-4" />
                        </Button>
                      </>
                    ) : s.status === "paused" ? (
                      <Button size="sm" variant="ghost" onClick={() => setStatus.mutate({ id: s.id, status: "active" })} title="Resume">
                        <Play className="h-4 w-4" />
                      </Button>
                    ) : null}
                    <Button size="sm" variant="ghost" onClick={() => del.mutate(s.id)} title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <p className="text-xs text-muted-foreground">
        Note: This release ships the scheduler foundation. Email/SFTP delivery pipelines will be added in the next release. "Run now" records execution and advances the next-run date.
      </p>
    </div>
  );
}
