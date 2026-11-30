import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listAlertEvents, listAlertConfigs, scanAlerts, setAlertStatus } from "@/lib/reports/alerts.functions";
import { useActiveCompany, canWriteAccounting } from "@/lib/active-company";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { AlertTriangle, RefreshCw, ShieldCheck, X, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/reports/alerts")({
  head: () => pageHead("Reports \u00b7 Alerts | eKhata", "Reports \u00b7 Alerts in eKhata: manage your business finances and daily operations."),
 component: AlertsPage });

const SEVERITY_VARIANT: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  info: "outline", warning: "secondary", critical: "destructive",
};

function AlertsPage() {
  const { companyId, branchId, role } = useActiveCompany();
  const canWrite = canWriteAccounting(role);
  const qc = useQueryClient();
  const [status, setStatus] = useState<"open"|"acknowledged"|"resolved"|"dismissed"|"all">("open");

  const listFn = useServerFn(listAlertEvents);
  const cfgListFn = useServerFn(listAlertConfigs);
  const scanFn = useServerFn(scanAlerts);
  const setStatusFn = useServerFn(setAlertStatus);

  const events = useQuery({
    queryKey: ["alert-events", companyId, status],
    enabled: !!companyId,
    queryFn: () => listFn({ data: { companyId: companyId!, status, limit: 200 } }),
  });
  const configs = useQuery({
    queryKey: ["alert-configs", companyId],
    enabled: !!companyId,
    queryFn: () => cfgListFn({ data: { companyId: companyId! } }),
  });
  const scan = useMutation({
    mutationFn: () => scanFn({ data: { companyId: companyId!, branchId: branchId ?? undefined } }),
    onSuccess: (r) => {
      toast.success(`Scan complete: ${r.created} new alert(s)`);
      qc.invalidateQueries({ queryKey: ["alert-events"] });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : "Scan failed"),
  });
  const setState = useMutation({
    mutationFn: (v: { id: string; s: "acknowledged"|"resolved"|"dismissed" }) =>
      setStatusFn({ data: { companyId: companyId!, id: v.id, status: v.s } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alert-events"] }),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Executive Alerts</h1>
          <p className="text-sm text-muted-foreground">Automatic business alerts across finance, cash, receivables, and inventory</p>
        </div>
        {canWrite && (
          <Button onClick={() => scan.mutate()} disabled={scan.isPending || !companyId}>
            <RefreshCw className={`h-4 w-4 ${scan.isPending ? "animate-spin" : ""}`} />
            Run scan
          </Button>
        )}
      </div>

      <div className="rounded-lg border bg-background p-3 flex items-end gap-3">
        <div className="w-[180px]">
          <label className="text-xs text-muted-foreground">Status</label>
          <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="acknowledged">Acknowledged</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="dismissed">Dismissed</SelectItem>
              <SelectItem value="all">All</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="text-xs text-muted-foreground ml-auto">
          {configs.data?.length ?? 0} alert rule(s) configured
        </div>
      </div>

      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Severity</TableHead><TableHead>Title</TableHead>
            <TableHead>Kind</TableHead><TableHead>Message</TableHead>
            <TableHead>Triggered</TableHead><TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {events.isLoading ? (
              <TableRow><TableCell colSpan={6} className="py-6 text-center text-sm text-muted-foreground">Loading…</TableCell></TableRow>
            ) : (events.data ?? []).length === 0 ? (
              <TableRow><TableCell colSpan={6} className="py-6 text-center text-sm text-muted-foreground">
                <ShieldCheck className="mx-auto mb-2 h-6 w-6 opacity-40" />
                No alerts. Run a scan to check the current state.
              </TableCell></TableRow>
            ) : (events.data ?? []).map((e) => (
              <TableRow key={e.id}>
                <TableCell><Badge variant={SEVERITY_VARIANT[e.severity] ?? "outline"}>{e.severity}</Badge></TableCell>
                <TableCell className="font-medium text-sm">
                  <div className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-muted-foreground" />{e.title}</div>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{e.kind}</TableCell>
                <TableCell className="text-sm">{e.message ?? "—"}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{new Date(e.triggered_at as string).toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  {canWrite && e.status === "open" && (
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="outline" onClick={() => setState.mutate({ id: e.id, s: "acknowledged" })}>
                        <CheckCircle2 className="h-4 w-4" /> Ack
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setState.mutate({ id: e.id, s: "resolved" })}>Resolve</Button>
                      <Button size="sm" variant="ghost" onClick={() => setState.mutate({ id: e.id, s: "dismissed" })}><X className="h-4 w-4" /></Button>
                    </div>
                  )}
                  {e.status !== "open" && <Badge variant="outline">{e.status}</Badge>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
