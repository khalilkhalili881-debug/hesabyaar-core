import { pageHead } from "@/lib/branding/page-head";
/**
 * Enterprise Sync Engine (v1.8.3) — Synchronization Center
 *
 * Presentation-only dashboard around the local sync engine. Never mutates
 * certified server tables directly.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  Loader2,
  Pause,
  Play,
  RefreshCcw,
  Square,
  Trash2,
  Wifi,
  WifiOff,
  History,
} from "lucide-react";
import { toast } from "sonner";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useActiveCompany } from "@/lib/active-company";
import {
  SyncEngine,
  offlineTxnQueue,
  syncLog,
  useConnectivity,
  loadOfflineSettings,
  type OfflineTxn,
  type SyncLogEntry,
  type SyncProgress,
} from "@/lib/offline";

export const Route = createFileRoute("/_authenticated/administration/sync")({
  head: () => pageHead("Administration \u00b7 Sync | eKhata", "Administration \u00b7 Sync in eKhata: manage your business finances and daily operations."),

  component: SyncCenterPage,
});

const STATE_STYLE: Record<SyncProgress["state"], string> = {
  idle: "border-border bg-muted text-muted-foreground",
  preparing: "border-info/30 bg-info/10 text-info",
  syncing: "border-info/30 bg-info/10 text-info",
  paused: "border-warning/30 bg-warning/10 text-warning",
  completed: "border-success/30 bg-success/10 text-success",
  failed: "border-danger/30 bg-danger/10 text-danger",
};

const OUTCOME_STYLE: Record<SyncLogEntry["outcome"], string> = {
  success: "text-success",
  failure: "text-danger",
  conflict: "text-danger",
  cancelled: "text-warning",
  info: "text-muted-foreground",
};

function SyncCenterPage() {
  const { companyId, branchId } = useActiveCompany();
  const { online } = useConnectivity();
  const engineRef = useRef<SyncEngine | null>(null);
  const [progress, setProgress] = useState<SyncProgress>({
    state: "idle",
    processed: 0,
    total: 0,
    succeeded: 0,
    failed: 0,
    conflicts: 0,
    startedAt: null,
    finishedAt: null,
    lastError: null,
  });
  const [rows, setRows] = useState<OfflineTxn[]>([]);
  const [logs, setLogs] = useState<SyncLogEntry[]>([]);
  const [autoSync, setAutoSync] = useState<boolean>(true);

  useEffect(() => {
    setAutoSync(loadOfflineSettings().autoSync);
  }, []);

  useEffect(() => {
    if (!companyId) return;
    const engine = new SyncEngine({ companyId, branchId });
    engineRef.current = engine;
    const unsub = engine.subscribe(setProgress);
    return () => {
      unsub();
      engine.destroy();
      engineRef.current = null;
    };
  }, [companyId, branchId]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (autoSync && online) engine.startAuto();
    else engine.stopAuto();
  }, [autoSync, online]);

  const refresh = async () => {
    if (!companyId) return;
    const [q, l] = await Promise.all([offlineTxnQueue.list(companyId), syncLog.list(companyId, 100)]);
    setRows(q);
    setLogs(l);
  };

  useEffect(() => {
    void refresh();
    const t = setInterval(() => void refresh(), 5000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId, progress.finishedAt]);

  const stats = useMemo(() => {
    const s = { pending: 0, failed: 0, conflict: 0, synced: 0, total: rows.length };
    for (const r of rows) {
      if (r.status === "pending_sync" || r.status === "syncing") s.pending++;
      if (r.status === "failed") s.failed++;
      if (r.status === "conflict") s.conflict++;
      if (r.status === "synced") s.synced++;
    }
    return s;
  }, [rows]);

  const runNow = async () => {
    const engine = engineRef.current;
    if (!engine || !companyId) return;
    if (!online) {
      toast.error("You are offline — reconnect to synchronize.");
      return;
    }
    try {
      await engine.run();
      toast.success("Synchronization run finished");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Sync failed");
    } finally {
      void refresh();
    }
  };

  const pauseResume = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (progress.state === "paused") engine.resume();
    else engine.pause();
  };

  const cancel = () => engineRef.current?.cancel();

  const clearHistory = async () => {
    if (!companyId) return;
    await syncLog.clear(companyId);
    toast.success("Sync history cleared");
    void refresh();
  };

  const retryFailed = async () => {
    if (!companyId) return;
    // Nudge failed items back into the sync queue via markFailed's counter reset happens
    // when the sync engine re-runs (it filters retryCount < maxRetries). Here we just move
    // failed → pending_sync so the next run picks them up.
    const failed = rows.filter((r) => r.status === "failed");
    for (const f of failed) {
      await offlineTxnQueue.submit({ ...f, retryCount: 0, lastError: null });
    }
    toast.success(`${failed.length} record(s) requeued`);
    void refresh();
  };

  if (!companyId) {
    return (
      <PageContainer>
        <PageHeader title="Synchronization Center" description="Pick a company to see sync state." />
      </PageContainer>
    );
  }

  const busy = progress.state === "syncing" || progress.state === "preparing";
  const pct = progress.total > 0 ? Math.round((progress.processed / progress.total) * 100) : 0;

  return (
    <PageContainer>
      <PageHeader
        icon={<RefreshCcw className="h-5 w-5" />}
        title="Synchronization Center"
        description="Enterprise sync engine — orchestrates local offline transactions to the cloud safely, with delta sync, retries and duplicate protection."
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {online ? "Online" : "Offline"}
            </Badge>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${STATE_STYLE[progress.state]}`}
            >
              {progress.state}
            </span>
          </div>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Pending"
          value={stats.pending}
          hint="Awaiting sync"
          icon={<Activity className="h-5 w-5" />}
          tone="warning"
        />
        <StatCard
          label="Synced"
          value={stats.synced}
          hint="Confirmed"
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="success"
        />
        <StatCard
          label="Failed / Conflict"
          value={stats.failed + stats.conflict}
          hint={`${stats.failed} failed · ${stats.conflict} conflict`}
          icon={<AlertTriangle className="h-5 w-5" />}
          tone={stats.failed + stats.conflict > 0 ? "danger" : "default"}
        />
        <StatCard
          label="Last Sync"
          value={progress.finishedAt ? new Date(progress.finishedAt).toLocaleTimeString() : "—"}
          hint={progress.startedAt ? `Started ${new Date(progress.startedAt).toLocaleTimeString()}` : "Not run yet"}
          icon={<History className="h-5 w-5" />}
        />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Controls" className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={runNow} disabled={busy || !online}>
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-2 h-4 w-4" />}
              Sync now
            </Button>
            <Button variant="outline" onClick={pauseResume} disabled={!busy && progress.state !== "paused"}>
              {progress.state === "paused" ? <Play className="mr-2 h-4 w-4" /> : <Pause className="mr-2 h-4 w-4" />}
              {progress.state === "paused" ? "Resume" : "Pause"}
            </Button>
            <Button variant="outline" onClick={cancel} disabled={!busy && progress.state !== "paused"}>
              <Square className="mr-2 h-4 w-4" /> Cancel
            </Button>
            <Button variant="outline" onClick={retryFailed} disabled={stats.failed === 0}>
              <RefreshCcw className="mr-2 h-4 w-4" /> Retry failed
            </Button>
            <div className="ml-auto flex items-center gap-2">
              <Label htmlFor="autosync" className="text-xs text-muted-foreground">Automatic (every 30s)</Label>
              <Switch id="autosync" checked={autoSync} onCheckedChange={setAutoSync} />
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {progress.total > 0
                  ? `Processed ${progress.processed} of ${progress.total}`
                  : "No transactions queued"}
              </span>
              <span>{pct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
            </div>
            {progress.lastError ? (
              <p className="mt-2 text-xs text-danger">{progress.lastError}</p>
            ) : null}
          </div>
        </SectionCard>

        <SectionCard title="Next Sync">
          <p className="text-sm text-muted-foreground">
            {autoSync && online
              ? "Automatic — runs every 30 seconds while online."
              : autoSync && !online
                ? "Automatic — paused until connectivity returns."
                : "Manual — trigger with Sync now."}
          </p>
          <div className="mt-3 flex items-start gap-2 rounded-md border bg-muted/30 p-3 text-xs text-muted-foreground">
            <CloudOff className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              The v1.8.3 engine ships with a safe no-op dispatcher. Certified accounting, posting and reporting logic is
              never bypassed — per-module dispatchers will be wired in later releases.
            </span>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Sync History"
        description="Latest 100 events. Persisted locally per company."
        className="mb-6"
      >
        <div className="mb-2 flex justify-end">
          <Button size="sm" variant="ghost" onClick={clearHistory} disabled={logs.length === 0}>
            <Trash2 className="mr-2 h-4 w-4" /> Clear history
          </Button>
        </div>
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2">When</th>
                <th className="px-3 py-2">Outcome</th>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Transaction</th>
                <th className="px-3 py-2">Message</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-muted-foreground">
                    No sync events yet.
                  </td>
                </tr>
              ) : (
                logs.map((l) => (
                  <tr key={l.id} className="border-t">
                    <td className="px-3 py-2 text-muted-foreground">{new Date(l.createdAt).toLocaleString()}</td>
                    <td className={`px-3 py-2 font-medium ${OUTCOME_STYLE[l.outcome]}`}>{l.outcome}</td>
                    <td className="px-3 py-2">{l.txnKind ?? "—"}</td>
                    <td className="px-3 py-2 font-mono text-xs text-muted-foreground">
                      {l.txnId ? l.txnId.slice(0, 8) : "—"}
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">{l.message}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <Link to="/administration/offline-queue" className="hover:text-primary">
          → Offline Queue
        </Link>
        <Link to="/administration/offline" className="hover:text-primary">
          → Offline Settings
        </Link>
      </div>
    </PageContainer>
  );
}
