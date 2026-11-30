import { pageHead } from "@/lib/branding/page-head";
/**
 * Offline-First Foundation (v1.8.1) — Offline Settings Admin Page
 *
 * Presentation-only surface. Reads/writes local offline preferences and cache
 * stats. Does NOT modify server data, accounting logic or database schema.
 */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  CloudOff,
  Cloud,
  RefreshCcw,
  Trash2,
  Database,
  ShieldCheck,
  HardDrive,
  Wifi,
  WifiOff,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { PageContainer, PageHeader, SectionCard } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useActiveCompany } from "@/lib/active-company";
import {
  DEFAULT_OFFLINE_SETTINGS,
  loadOfflineSettings,
  saveOfflineSettings,
  offlineStorage,
  useConnectivity,
  OFFLINE_ENTITIES,
  type CacheStats,
  type OfflineSettings,
} from "@/lib/offline";

export const Route = createFileRoute("/_authenticated/administration/offline")({
  head: () => pageHead("Administration \u00b7 Offline | eKhata", "Administration \u00b7 Offline in eKhata: manage your business finances and daily operations."),

  component: OfflineSettingsPage,
});

function formatBytes(bytes: number): string {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(n < 10 ? 2 : 1)} ${units[i]}`;
}

function OfflineSettingsPage() {
  const { companyId } = useActiveCompany();
  const { online, lastChangedAt } = useConnectivity();
  const [settings, setSettings] = useState<OfflineSettings>(DEFAULT_OFFLINE_SETTINGS);
  const [stats, setStats] = useState<CacheStats | null>(null);
  const [busy, setBusy] = useState(false);
  const available = offlineStorage.available();

  useEffect(() => {
    setSettings(loadOfflineSettings());
  }, []);

  const refreshStats = async () => {
    if (!available) return;
    setBusy(true);
    try {
      const s = await offlineStorage.stats(companyId ?? undefined);
      setStats(s);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    void refreshStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId, available]);

  const update = (patch: Partial<OfflineSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveOfflineSettings(next);
    toast.success("Offline preference saved");
  };

  const clearCompanyCache = async () => {
    if (!companyId) return;
    setBusy(true);
    try {
      await offlineStorage.clearCompany(companyId);
      toast.success("Company cache cleared");
      await refreshStats();
    } finally {
      setBusy(false);
    }
  };

  const clearAll = async () => {
    setBusy(true);
    try {
      await offlineStorage.clearAll();
      toast.success("Local cache cleared");
      await refreshStats();
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageContainer>
      <PageHeader
        icon={<CloudOff className="h-5 w-5" />}
        title="Offline Settings"
        description="Local data, cache management, connectivity status and offline preferences for eKhata."
        actions={
          <Badge variant="secondary" className="gap-1">
            {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {online ? "Online" : "Offline"}
          </Badge>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Connectivity"
          value={online ? "Online" : "Offline"}
          hint={lastChangedAt ? `Changed ${new Date(lastChangedAt).toLocaleTimeString()}` : "Live status"}
          icon={online ? <Cloud className="h-5 w-5" /> : <CloudOff className="h-5 w-5" />}
          tone={online ? "success" : "warning"}
        />
        <StatCard
          label="Local Storage"
          value={available ? "Ready" : "Unavailable"}
          hint={available ? "IndexedDB attached" : "Browser storage disabled"}
          icon={<Database className="h-5 w-5" />}
          tone={available ? "success" : "danger"}
        />
        <StatCard
          label="Cached Records"
          value={stats?.totalRecords ?? "—"}
          hint={stats ? `${stats.pendingSync} pending` : "Loading…"}
          icon={<HardDrive className="h-5 w-5" />}
        />
        <StatCard
          label="Storage Usage"
          value={stats ? formatBytes(stats.approximateBytes) : "—"}
          hint="Approximate"
          icon={<HardDrive className="h-5 w-5" />}
          tone="info"
        />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SectionCard title="Offline Mode" description="Control how the app behaves without an internet connection.">
          <div className="space-y-4">
            <SettingRow
              label="Enable Offline Mode"
              hint="Cache reference data locally so the app keeps working when disconnected."
            >
              <Switch checked={settings.enabled} onCheckedChange={(v) => update({ enabled: v })} />
            </SettingRow>
            <SettingRow
              label="Automatic Synchronization"
              hint="Attempt to sync pending changes as soon as the connection returns. (Sync engine ships in v1.8.2.)"
            >
              <Switch checked={settings.autoSync} onCheckedChange={(v) => update({ autoSync: v })} />
            </SettingRow>
            <SettingRow
              label="Encrypt Local Data (preview)"
              hint="Prepare local records for on-device encryption. Enabled per-device once the encryption engine is released."
            >
              <Switch checked={settings.encryptLocalData} onCheckedChange={(v) => update({ encryptLocalData: v })} />
            </SettingRow>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <Label htmlFor="retention">Offline Data Retention (days)</Label>
                <Input
                  id="retention"
                  type="number"
                  min={1}
                  max={365}
                  value={settings.retentionDays}
                  onChange={(e) => update({ retentionDays: Math.max(1, Math.min(365, Number(e.target.value) || 30)) })}
                />
              </div>
              <div className="flex items-end">
                <div className="rounded-md border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                  Older synced records are pruned to keep local storage healthy.
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Cache Management" description="Rebuild or clear the local database. Server data is not affected.">
          <div className="space-y-3">
            <div className="rounded-md border bg-muted/40 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Last synchronization</span>
                <span className="font-medium">
                  {stats?.lastSyncAt ? new Date(stats.lastSyncAt).toLocaleString() : "Never"}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-muted-foreground">Pending changes</span>
                <span className="font-medium">{stats?.pendingSync ?? 0}</span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-muted-foreground">Conflicts</span>
                <span className="font-medium">{stats?.conflicts ?? 0}</span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-muted-foreground">Failed</span>
                <span className="font-medium">{stats?.failed ?? 0}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={refreshStats} disabled={busy || !available}>
                {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-2 h-4 w-4" />}
                Refresh
              </Button>
              <Button variant="outline" size="sm" onClick={clearCompanyCache} disabled={busy || !available || !companyId}>
                <Trash2 className="mr-2 h-4 w-4" />
                Clear this company
              </Button>
              <Button variant="destructive" size="sm" onClick={clearAll} disabled={busy || !available}>
                <Trash2 className="mr-2 h-4 w-4" />
                Clear all local data
              </Button>
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Prepared Local Entities"
        description="These entities are wired for local caching once the synchronization engine (v1.8.2) is enabled."
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {OFFLINE_ENTITIES.map((e) => (
            <div
              key={e}
              className="flex items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm text-muted-foreground"
            >
              <Database className="h-4 w-4 text-primary/70" />
              <span className="truncate">{e}</span>
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-info/30 bg-info/5 p-4 text-sm text-info">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          Local data is isolated per company and per browser profile. Clearing the cache only removes on-device copies —
          server-side records, accounting entries, and audit trails are never affected.
        </div>
      </div>
    </PageContainer>
  );
}

function SettingRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="text-sm font-medium text-foreground">{label}</div>
        {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
