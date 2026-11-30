import { pageHead } from "@/lib/branding/page-head";
/**
 * Enterprise Backup & Disaster Recovery System (v1.8.5)
 * Administration → Backup & Recovery Center
 *
 * Presentation-only dashboard around the local backup engine. Never mutates
 * certified server tables — snapshots and restores operate on the local
 * offline stack.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  CloudOff,
  Download,
  FileArchive,
  HardDrive,
  History,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useActiveCompany } from "@/lib/active-company";
import { useConnectivity } from "@/lib/offline";
import {
  backupEngine,
  disasterRecovery,
  loadBackupPreferences,
  saveBackupPreferences,
  DEFAULT_BACKUP_SCOPE,
  type BackupMeta,
  type BackupPreferences,
  type BackupPreview,
  type BackupScope,
  type HealthReport,
} from "@/lib/offline/backup";

export const Route = createFileRoute("/_authenticated/administration/backup")({
  head: () => pageHead("Administration \u00b7 Backup | eKhata", "Administration \u00b7 Backup in eKhata: manage your business finances and daily operations."),

  component: BackupCenterPage,
});

const HEALTH_STYLE: Record<BackupMeta["health"], string> = {
  healthy: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  corrupt: "border-danger/30 bg-danger/10 text-danger",
  unknown: "border-border bg-muted text-muted-foreground",
};

const SCOPE_LABELS: Record<keyof BackupScope, string> = {
  companyData: "Company data",
  branchData: "Branch data",
  customers: "Customers",
  suppliers: "Suppliers",
  products: "Products",
  inventory: "Inventory",
  transactions: "Transactions",
  offlineQueue: "Offline queue",
  syncHistory: "Sync history",
  conflicts: "Conflicts",
  auditLogs: "Audit logs",
  settings: "Application settings",
  userPreferences: "User preferences",
};

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

function BackupCenterPage() {
  const { companyId, branchId } = useActiveCompany();
  const { online } = useConnectivity();
  const [prefs, setPrefs] = useState<BackupPreferences | null>(null);
  const [rows, setRows] = useState<BackupMeta[]>([]);
  const [health, setHealth] = useState<HealthReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [preview, setPreview] = useState<BackupPreview | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<BackupMeta | null>(null);

  useEffect(() => {
    setPrefs(loadBackupPreferences());
  }, []);

  const refresh = async () => {
    if (!companyId) return;
    const [list, hc] = await Promise.all([backupEngine.list(companyId), disasterRecovery.healthCheck(companyId)]);
    setRows(list);
    setHealth(hc);
  };

  useEffect(() => {
    void refresh();
    const t = setInterval(() => void refresh(), 10000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId]);

  const stats = useMemo(() => {
    const total = rows.length;
    const size = rows.reduce((acc, r) => acc + r.sizeBytes, 0);
    const corrupt = rows.filter((r) => r.health === "corrupt").length;
    const lastAt = rows[0]?.createdAt ?? null;
    return { total, size, corrupt, lastAt };
  }, [rows]);

  const nextRun = useMemo(() => {
    if (!prefs?.schedule.enabled) return "Automatic backups are off";
    switch (prefs.schedule.frequency) {
      case "daily":
        return "Runs daily at midnight (local time)";
      case "weekly":
        return "Runs weekly on Sunday";
      case "monthly":
        return "Runs on the 1st of each month";
      case "custom":
        return prefs.schedule.customHint ?? "Custom schedule";
      default:
        return "Off";
    }
  }, [prefs]);

  if (!companyId) {
    return (
      <PageContainer>
        <PageHeader title="Backup & Recovery Center" description="Pick a company to view backups." />
      </PageContainer>
    );
  }

  const savePrefs = (next: BackupPreferences) => {
    setPrefs(next);
    saveBackupPreferences(next);
  };

  const createNow = async () => {
    if (!prefs) return;
    setBusy(true);
    try {
      const meta = await backupEngine.create({
        companyId,
        branchId,
        type: "manual",
        location: "local",
        scope: prefs.scope,
        note: note.trim() || undefined,
      });
      toast.success(`Backup created — ${formatBytes(meta.sizeBytes)}`);
      setNote("");
      await refresh();
      await backupEngine.applyRetention(companyId, prefs.retention);
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Backup failed");
    } finally {
      setBusy(false);
    }
  };

  const verifyOne = async (meta: BackupMeta) => {
    const v = await backupEngine.verify(companyId, meta.id);
    if (!v) return;
    setPreview(v);
    if (v.checksumOk && v.formatOk && v.companyMatches) {
      toast.success(`Backup ${meta.id.slice(0, 8)} verified`);
    } else {
      toast.error(`Backup ${meta.id.slice(0, 8)} failed integrity check`);
    }
    void refresh();
  };

  const downloadOne = async (meta: BackupMeta) => {
    const blob = await backupEngine.downloadBlob(companyId, meta.id);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ekhata-backup-${meta.id.slice(0, 8)}-${meta.createdAt.slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteOne = async (meta: BackupMeta) => {
    if (!confirm(`Delete backup ${meta.id.slice(0, 8)}? This cannot be undone.`)) return;
    await backupEngine.remove(companyId, meta.id);
    toast.success("Backup deleted");
    void refresh();
  };

  const runRestore = async () => {
    if (!restoreTarget) return;
    setBusy(true);
    try {
      const result = await backupEngine.restore(companyId, restoreTarget.id);
      if (result.ok) {
        toast.success(
          `Restored ${Object.values(result.restored).reduce((a, b) => a + b, 0)} record(s). Safe snapshot: ${result.safeSnapshotId?.slice(0, 8) ?? "—"}`,
        );
      } else {
        toast.error(result.error ?? "Restore failed");
      }
      setRestoreTarget(null);
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const runHealthCheck = async () => {
    setBusy(true);
    try {
      const hc = await disasterRecovery.healthCheck(companyId);
      setHealth(hc);
      toast.success("Health check complete");
    } finally {
      setBusy(false);
    }
  };

  const runRebuild = async () => {
    setBusy(true);
    try {
      const r = await disasterRecovery.rebuildIndex(companyId);
      toast.success(`Index rebuilt — ${r.healed}/${r.scanned} healthy`);
      void refresh();
    } finally {
      setBusy(false);
    }
  };

  const runRepair = async () => {
    setBusy(true);
    try {
      const r = await disasterRecovery.repairLocalStorage(companyId);
      toast.success(`Repaired local storage — ${r.removed} corrupt backup(s) removed`);
      void refresh();
    } finally {
      setBusy(false);
    }
  };

  const runEmergencyExport = async () => {
    setBusy(true);
    try {
      const blob = await disasterRecovery.emergencyExport(companyId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ekhata-emergency-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Emergency export ready");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageContainer>
      <PageHeader
        icon={<Archive className="h-5 w-5" />}
        title="Backup & Recovery Center"
        description="Enterprise-grade snapshot, verification and disaster-recovery controls for the offline-first stack. Local backups always work — cloud targets can be connected later."
        actions={
          <Badge variant="secondary" className="gap-1">
            {online ? <ShieldCheck className="h-3 w-3" /> : <CloudOff className="h-3 w-3" />}
            {online ? "Online" : "Offline — local only"}
          </Badge>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Backups"
          value={stats.total}
          hint={stats.lastAt ? `Last ${new Date(stats.lastAt).toLocaleString()}` : "None yet"}
          icon={<FileArchive className="h-5 w-5" />}
        />
        <StatCard
          label="Storage used"
          value={formatBytes(stats.size)}
          hint="Approximate local size"
          icon={<HardDrive className="h-5 w-5" />}
        />
        <StatCard
          label="Corrupt"
          value={stats.corrupt}
          hint={stats.corrupt > 0 ? "Run repair" : "All healthy"}
          icon={<AlertTriangle className="h-5 w-5" />}
          tone={stats.corrupt > 0 ? "danger" : "success"}
        />
        <StatCard
          label="Next backup"
          value={prefs?.schedule.enabled ? prefs.schedule.frequency : "Off"}
          hint={nextRun}
          icon={<History className="h-5 w-5" />}
        />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title="Create backup" className="lg:col-span-2">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <Label className="text-xs text-muted-foreground">Backup note</Label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional note — e.g. before end-of-month close"
                rows={3}
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Scope</Label>
              <div className="mt-1 grid max-h-40 grid-cols-2 gap-1 overflow-auto rounded-md border p-2 text-xs">
                {(Object.keys(DEFAULT_BACKUP_SCOPE) as Array<keyof BackupScope>).map((k) => (
                  <label key={k} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={prefs?.scope[k] ?? true}
                      onChange={(e) => {
                        if (!prefs) return;
                        savePrefs({ ...prefs, scope: { ...prefs.scope, [k]: e.target.checked } });
                      }}
                    />
                    {SCOPE_LABELS[k]}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button onClick={createNow} disabled={busy}>
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Archive className="mr-2 h-4 w-4" />}
              Create backup now
            </Button>
            <span className="text-xs text-muted-foreground">
              Local IndexedDB · deterministic checksum · rollback-safe restore
            </span>
          </div>
        </SectionCard>

        <SectionCard title="Automatic schedule">
          <div className="flex items-center justify-between">
            <Label htmlFor="autobk" className="text-sm">Enable automatic backups</Label>
            <Switch
              id="autobk"
              checked={prefs?.schedule.enabled ?? false}
              onCheckedChange={(v) =>
                prefs && savePrefs({ ...prefs, schedule: { ...prefs.schedule, enabled: v } })
              }
            />
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2">
            <div>
              <Label className="text-xs text-muted-foreground">Frequency</Label>
              <Select
                value={prefs?.schedule.frequency ?? "daily"}
                onValueChange={(v) =>
                  prefs &&
                  savePrefs({
                    ...prefs,
                    schedule: { ...prefs.schedule, frequency: v as BackupPreferences["schedule"]["frequency"] },
                  })
                }
              >
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                  <SelectItem value="off">Off</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Storage location</Label>
              <Select
                value={prefs?.schedule.storageLocation ?? "local"}
                onValueChange={(v) =>
                  prefs &&
                  savePrefs({
                    ...prefs,
                    schedule: { ...prefs.schedule, storageLocation: v as BackupPreferences["schedule"]["storageLocation"] },
                  })
                }
              >
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="local">Local (this device)</SelectItem>
                  <SelectItem value="cloud">Cloud (coming soon)</SelectItem>
                  <SelectItem value="download">Download bundle</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs text-muted-foreground">Keep last N</Label>
                <Input
                  type="number"
                  min={1}
                  value={prefs?.retention.keepLastN ?? 20}
                  onChange={(e) =>
                    prefs &&
                    savePrefs({
                      ...prefs,
                      retention: { ...prefs.retention, keepLastN: Math.max(1, Number(e.target.value) || 1) },
                    })
                  }
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Max age (days)</Label>
                <Input
                  type="number"
                  min={1}
                  value={prefs?.retention.maxAgeDays ?? 90}
                  onChange={(e) =>
                    prefs &&
                    savePrefs({
                      ...prefs,
                      retention: { ...prefs.retention, maxAgeDays: Math.max(1, Number(e.target.value) || 1) },
                    })
                  }
                />
              </div>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{nextRun}</p>
        </SectionCard>
      </div>

      <SectionCard
        title="Backup history"
        description="Local backup snapshots with checksum-verified integrity."
        className="mb-6"
      >
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Backup</th>
                <th className="px-3 py-2">Created</th>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Size</th>
                <th className="px-3 py-2">Checksum</th>
                <th className="px-3 py-2">Health</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-10 text-center text-muted-foreground">
                    No backups yet. Create your first one above.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="px-3 py-2 font-mono text-xs text-muted-foreground">
                      {r.id.slice(0, 8)}
                      {r.note ? <div className="text-[11px] text-muted-foreground/80">{r.note}</div> : null}
                    </td>
                    <td className="px-3 py-2 text-xs">{new Date(r.createdAt).toLocaleString()}</td>
                    <td className="px-3 py-2 text-xs capitalize">{r.type} · {r.location}</td>
                    <td className="px-3 py-2 text-xs">{formatBytes(r.sizeBytes)}</td>
                    <td className="px-3 py-2 font-mono text-[11px] text-muted-foreground">{r.checksum}</td>
                    <td className="px-3 py-2">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${HEALTH_STYLE[r.health]}`}>
                        {r.health}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => verifyOne(r)}>
                          <ShieldCheck className="mr-1 h-3.5 w-3.5" /> Verify
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => downloadOne(r)}>
                          <Download className="mr-1 h-3.5 w-3.5" /> Download
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setRestoreTarget(r)}>
                          <RotateCcw className="mr-1 h-3.5 w-3.5" /> Restore
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => deleteOne(r)}>
                          <Trash2 className="mr-1 h-3.5 w-3.5" /> Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard
        title="Disaster recovery"
        description="Emergency tools for health checks, index rebuild, local storage repair and unfiltered export."
        className="mb-6"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Button variant="outline" onClick={runHealthCheck} disabled={busy}>
            <Stethoscope className="mr-2 h-4 w-4" /> Health check
          </Button>
          <Button variant="outline" onClick={runRebuild} disabled={busy}>
            <Wrench className="mr-2 h-4 w-4" /> Rebuild index
          </Button>
          <Button variant="outline" onClick={runRepair} disabled={busy}>
            <Wrench className="mr-2 h-4 w-4" /> Repair local storage
          </Button>
          <Button variant="outline" onClick={runEmergencyExport} disabled={busy}>
            <Download className="mr-2 h-4 w-4" /> Emergency export
          </Button>
        </div>
        {health ? (
          <div className="mt-3 grid grid-cols-2 gap-2 rounded-md border bg-muted/30 p-3 text-xs sm:grid-cols-4">
            <HealthRow label="Storage" ok={health.storageAvailable} value={health.storageAvailable ? "Available" : "Unavailable"} />
            <HealthRow label="Backups" ok={health.corruptCount === 0} value={`${health.backupCount} · ${health.corruptCount} corrupt`} />
            <HealthRow label="Pending sync" ok={health.pendingSyncCount === 0} value={String(health.pendingSyncCount)} />
            <HealthRow label="Failed sync" ok={health.failedSyncCount === 0} value={String(health.failedSyncCount)} />
            <HealthRow label="Conflicts" ok={health.conflictCount === 0} value={String(health.conflictCount)} />
            <HealthRow label="Last backup" ok={!!health.lastBackupAt} value={health.lastBackupAt ? new Date(health.lastBackupAt).toLocaleString() : "—"} />
            <HealthRow label="Last sync" ok={!!health.lastSyncAt} value={health.lastSyncAt ? new Date(health.lastSyncAt).toLocaleString() : "—"} />
          </div>
        ) : null}
      </SectionCard>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <Link to="/administration/sync" className="hover:text-primary">→ Synchronization Center</Link>
        <Link to="/administration/conflicts" className="hover:text-primary">→ Conflict Resolution Center</Link>
      </div>

      {/* Preview dialog */}
      <Dialog open={!!preview} onOpenChange={(v) => (!v ? setPreview(null) : undefined)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" /> Backup verification
            </DialogTitle>
            <DialogDescription>
              {preview ? `Backup ${preview.meta.id.slice(0, 8)} · ${new Date(preview.meta.createdAt).toLocaleString()}` : ""}
            </DialogDescription>
          </DialogHeader>
          {preview ? (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2 text-xs">
                <CheckRow label="Checksum" ok={preview.checksumOk} />
                <CheckRow label="Format" ok={preview.formatOk} />
                <CheckRow label="Company" ok={preview.companyMatches} />
              </div>
              <div className="rounded border">
                <div className="border-b bg-muted/40 px-3 py-1.5 text-xs font-medium">Contents</div>
                <table className="w-full text-xs">
                  <tbody>
                    {preview.entities.length === 0 ? (
                      <tr><td className="px-3 py-2 text-muted-foreground">Empty snapshot.</td></tr>
                    ) : (
                      preview.entities.map((e) => (
                        <tr key={e.entity} className="border-t">
                          <td className="px-3 py-1 font-mono text-muted-foreground">{e.entity}</td>
                          <td className="px-3 py-1 text-right">{e.count}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Restore confirmation */}
      <Dialog open={!!restoreTarget} onOpenChange={(v) => (!v ? setRestoreTarget(null) : undefined)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4" /> Restore backup
            </DialogTitle>
            <DialogDescription>
              This restores the local offline stack from backup{" "}
              <span className="font-mono">{restoreTarget?.id.slice(0, 8)}</span>. A safe snapshot of the current
              state is created first, so you can roll back if needed.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded border bg-muted/30 p-3 text-xs text-muted-foreground">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              <span>
                Certified server data (accounting, posting, reporting) is never modified by this action. Only local
                offline records are affected.
              </span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRestoreTarget(null)} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={runRestore} disabled={busy}>
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RotateCcw className="mr-2 h-4 w-4" />}
              Confirm restore
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}

function HealthRow({ label, ok, value }: { label: string; ok: boolean; value: string }) {
  return (
    <div className="flex items-center justify-between rounded border bg-background px-2 py-1">
      <span className="text-muted-foreground">{label}</span>
      <span className={`inline-flex items-center gap-1 ${ok ? "text-success" : "text-warning"}`}>
        {ok ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
        <span className="font-medium">{value}</span>
      </span>
    </div>
  );
}

function CheckRow({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className={`flex items-center justify-between rounded border px-2 py-1 ${ok ? "border-success/40 bg-success/5" : "border-danger/40 bg-danger/5"}`}>
      <span className="text-muted-foreground">{label}</span>
      <span className={`inline-flex items-center gap-1 ${ok ? "text-success" : "text-danger"}`}>
        {ok ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
        {ok ? "OK" : "Fail"}
      </span>
    </div>
  );
}
