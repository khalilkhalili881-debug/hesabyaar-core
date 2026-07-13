/**
 * Enterprise Status Aggregator (v1.9.2)
 * ------------------------------------------------------------------
 * Presentation-only hook that combines offline queue, sync, backup,
 * conflict, license, session and connectivity signals into a single
 * memoised snapshot for header / sidebar / user-menu badges.
 *
 * Additive: does not mutate any store, only reads existing state.
 */
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useActiveCompany } from "@/lib/active-company";
import { useConnectivity } from "@/lib/offline/status";
import { offlineTxnQueue } from "@/lib/offline/txn-queue";
import { conflictStore } from "@/lib/offline/conflicts";
import { backupEngine, loadBackupPreferences } from "@/lib/offline/backup";
import { currentLicense, validate, listInstallations } from "@/lib/license/engine";

export type StatusTone = "healthy" | "info" | "warning" | "critical" | "inactive";

export interface StatusSignal {
  key: string;
  label: string;
  tone: StatusTone;
  value: string | number;
  detail: string;
  href?: string;
}

export interface EnterpriseStatus {
  online: boolean;
  pendingSync: number;
  failedSync: number;
  conflicts: number;
  pendingApprovals: number;
  unreadAlerts: number;
  backup: {
    lastAt: string | null;
    dueInDays: number | null; // negative = overdue
    tone: StatusTone;
  };
  license: {
    status: "active" | "grace" | "expired" | "invalid" | "none";
    daysUntilExpiry: number;
    tone: StatusTone;
  };
  session: {
    active: boolean;
    expiresInMinutes: number | null;
    trustedDevice: boolean;
  };
  loading: boolean;
}

const REFRESH_MS = 15_000;

function tickInterval(ms: number) {
  const [, setT] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setT((v) => v + 1), ms);
    return () => window.clearInterval(id);
  }, [ms]);
}

function scheduleDueDays(prefs: ReturnType<typeof loadBackupPreferences>, lastAt: string | null): number | null {
  const freq = prefs.schedule.frequency;
  if (freq === "off") return null;
  if (!lastAt) return -1;
  const days: Record<string, number> = { daily: 1, weekly: 7, monthly: 30, custom: 7 };
  const window = days[freq] ?? 7;
  const elapsed = (Date.now() - new Date(lastAt).getTime()) / (24 * 60 * 60 * 1000);
  return Math.round(window - elapsed);
}


export function useEnterpriseStatus(): EnterpriseStatus {
  const { companyId } = useActiveCompany();
  const { online } = useConnectivity();
  tickInterval(REFRESH_MS);

  const offlineQueryKey = ["enterprise-status", "offline", companyId] as const;
  const offlineQ = useQuery({
    queryKey: offlineQueryKey,
    enabled: !!companyId,
    staleTime: 10_000,
    refetchInterval: REFRESH_MS,
    queryFn: async () => {
      if (!companyId) return { pending: 0, failed: 0, conflicts: 0 };
      const [txns, conflicts] = await Promise.all([
        offlineTxnQueue.list(companyId).catch(() => []),
        conflictStore.list(companyId).catch(() => []),
      ]);
      const pending = txns.filter((t) => t.status === "pending_sync" || t.status === "syncing").length;
      const failed = txns.filter((t) => t.status === "failed").length;
      const open = conflicts.filter((c) => c.status === "open" || c.status === "detected").length;
      return { pending, failed, conflicts: open };
    },
  });

  const backupQ = useQuery({
    queryKey: ["enterprise-status", "backup", companyId],
    enabled: !!companyId,
    staleTime: 30_000,
    refetchInterval: REFRESH_MS * 2,
    queryFn: async () => {
      if (!companyId) return { lastAt: null as string | null, dueInDays: null as number | null };
      const [backups] = await Promise.all([backupEngine.list(companyId).catch(() => [])]);
      const prefs = loadBackupPreferences();
      const lastAt = backups[0]?.createdAt ?? null;
      return { lastAt, dueInDays: scheduleDueDays(prefs, lastAt) };
    },
  });

  const alertsQ = useQuery({
    queryKey: ["enterprise-status", "alerts", companyId],
    enabled: !!companyId,
    staleTime: 30_000,
    refetchInterval: REFRESH_MS * 2,
    queryFn: async () => {
      if (!companyId) return { unread: 0, approvals: 0 };
      const [{ count: unread }, { count: approvals }] = await Promise.all([
        supabase
          .from("alert_events")
          .select("id", { count: "exact", head: true })
          .eq("company_id", companyId)
          .eq("status", "open"),
        supabase
          .from("journal_entries")
          .select("id", { count: "exact", head: true })
          .eq("company_id", companyId)
          .eq("status", "pending_approval")
          .then((r) => (r.error ? { count: 0 } : r)),
      ]);
      return { unread: unread ?? 0, approvals: approvals ?? 0 };
    },
  });

  const sessionQ = useQuery({
    queryKey: ["enterprise-status", "session"],
    staleTime: 60_000,
    refetchInterval: 60_000,
    queryFn: async () => {
      const { data } = await supabase.auth.getSession();
      const s = data.session;
      if (!s) return { active: false, expiresInMinutes: null as number | null };
      const expMs = (s.expires_at ?? 0) * 1000;
      const mins = Math.max(0, Math.round((expMs - Date.now()) / 60000));
      return { active: true, expiresInMinutes: Number.isFinite(mins) ? mins : null };
    },
  });

  return useMemo<EnterpriseStatus>(() => {
    const off = offlineQ.data ?? { pending: 0, failed: 0, conflicts: 0 };
    const bkp = backupQ.data ?? { lastAt: null, dueInDays: null };
    const alerts = alertsQ.data ?? { unread: 0, approvals: 0 };
    const sess = sessionQ.data ?? { active: false, expiresInMinutes: null };

    // License
    const lic = currentLicense();
    let licenseStatus: EnterpriseStatus["license"]["status"] = "none";
    let licenseTone: StatusTone = "inactive";
    let daysUntilExpiry = 0;
    if (lic) {
      const v = validate({ online });
      licenseStatus = v.status as EnterpriseStatus["license"]["status"];
      daysUntilExpiry = v.daysUntilExpiry;
      licenseTone =
        v.status === "active" && v.daysUntilExpiry > 14
          ? "healthy"
          : v.status === "active"
            ? "warning"
            : v.status === "grace"
              ? "warning"
              : "critical";
    }

    // Backup tone
    let backupTone: StatusTone = "inactive";
    if (bkp.lastAt) {
      if (bkp.dueInDays == null) backupTone = "healthy";
      else if (bkp.dueInDays < 0) backupTone = "critical";
      else if (bkp.dueInDays <= 1) backupTone = "warning";
      else backupTone = "healthy";
    } else if (bkp.dueInDays === -1) {
      backupTone = "critical";
    }

    const trustedDevice = (() => {
      try {
        return listInstallations().length > 0;
      } catch {
        return false;
      }
    })();

    return {
      online,
      pendingSync: off.pending,
      failedSync: off.failed,
      conflicts: off.conflicts,
      pendingApprovals: alerts.approvals,
      unreadAlerts: alerts.unread,
      backup: { lastAt: bkp.lastAt, dueInDays: bkp.dueInDays, tone: backupTone },
      license: { status: licenseStatus, daysUntilExpiry, tone: licenseTone },
      session: { active: sess.active, expiresInMinutes: sess.expiresInMinutes, trustedDevice },
      loading: offlineQ.isLoading || backupQ.isLoading || alertsQ.isLoading,
    };
  }, [offlineQ.data, offlineQ.isLoading, backupQ.data, backupQ.isLoading, alertsQ.data, alertsQ.isLoading, sessionQ.data, online]);
}

export function toneClasses(tone: StatusTone): { dot: string; badge: string; text: string } {
  switch (tone) {
    case "healthy":
      return { dot: "bg-emerald-500", badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30", text: "text-emerald-600 dark:text-emerald-400" };
    case "info":
      return { dot: "bg-sky-500", badge: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30", text: "text-sky-600 dark:text-sky-400" };
    case "warning":
      return { dot: "bg-amber-500", badge: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30", text: "text-amber-600 dark:text-amber-400" };
    case "critical":
      return { dot: "bg-red-500", badge: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30", text: "text-red-600 dark:text-red-400" };
    case "inactive":
    default:
      return { dot: "bg-muted-foreground/40", badge: "bg-muted text-muted-foreground border-border", text: "text-muted-foreground" };
  }
}

export function badgesFor(status: EnterpriseStatus): StatusSignal[] {
  const out: StatusSignal[] = [];
  out.push({
    key: "online",
    label: status.online ? "Online" : "Offline",
    tone: status.online ? "healthy" : "warning",
    value: status.online ? "●" : "◌",
    detail: status.online ? "Connected to the network" : "Working offline — changes will sync when back online",
    href: "/administration/offline",
  });
  if (status.pendingSync > 0) {
    out.push({
      key: "pending",
      label: "Pending Sync",
      tone: "info",
      value: status.pendingSync,
      detail: `${status.pendingSync} transaction(s) waiting to sync`,
      href: "/administration/sync",
    });
  }
  if (status.failedSync > 0) {
    out.push({
      key: "failed",
      label: "Failed Sync",
      tone: "critical",
      value: status.failedSync,
      detail: `${status.failedSync} transaction(s) failed to sync`,
      href: "/administration/sync",
    });
  }
  if (status.conflicts > 0) {
    out.push({
      key: "conflicts",
      label: "Conflicts",
      tone: "warning",
      value: status.conflicts,
      detail: `${status.conflicts} unresolved conflict(s)`,
      href: "/administration/conflicts",
    });
  }
  if (status.pendingApprovals > 0) {
    out.push({
      key: "approvals",
      label: "Pending Approvals",
      tone: "info",
      value: status.pendingApprovals,
      detail: `${status.pendingApprovals} journal entr(y|ies) awaiting approval`,
      href: "/accounting/approval-queue",
    });
  }
  if (status.unreadAlerts > 0) {
    out.push({
      key: "alerts",
      label: "Unread Alerts",
      tone: "info",
      value: status.unreadAlerts > 9 ? "9+" : status.unreadAlerts,
      detail: `${status.unreadAlerts} open alert(s)`,
      href: "/reports/alerts",
    });
  }
  if (status.backup.tone !== "inactive") {
    out.push({
      key: "backup",
      label: status.backup.tone === "critical" ? "Backup Due" : "Backup",
      tone: status.backup.tone,
      value: status.backup.tone === "healthy" ? "✓" : "!",
      detail: status.backup.lastAt
        ? `Last backup ${new Date(status.backup.lastAt).toLocaleString()}`
        : "No backups on this device",
      href: "/administration/backup",
    });
  }
  if (status.license.status !== "none") {
    const d = status.license.daysUntilExpiry;
    out.push({
      key: "license",
      label: "License",
      tone: status.license.tone,
      value: d <= 0 ? "!" : `${d}d`,
      detail:
        status.license.status === "active"
          ? d > 14
            ? `License healthy · ${d} days remaining`
            : `License expires in ${d} day(s)`
          : status.license.status === "grace"
            ? "License in grace period"
            : "License expired or invalid",
      href: "/administration/license",
    });
  }
  return out;
}
