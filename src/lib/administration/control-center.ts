/**
 * HesabYaar ERP v1.8.9 — Enterprise Administration Center
 *
 * Additive aggregation + role/permission + notification layer. No certified
 * business logic (accounting, reporting, journals, posting) is touched.
 * This module only READS from existing offline / sync / backup / license /
 * auth stores and derives a unified operational snapshot.
 */
import { offlineTxnQueue } from "@/lib/offline/txn-queue";
import { syncLog } from "@/lib/offline/sync-log";
import { conflictStore } from "@/lib/offline/conflicts";
import { backupEngine, disasterRecovery, type HealthReport } from "@/lib/offline/backup";
import { offlineStorage } from "@/lib/offline/storage";
import { computeStats as computeFileStats, formatBytes } from "@/lib/offline/file-storage";
import { currentLicense, usage as licenseUsage, validate as validateLicense, listInstallations, auditLog as licenseAudit } from "@/lib/license";
import { listDevices, auditLog as authAudit } from "@/lib/auth";

export type HealthTone = "ok" | "warn" | "critical" | "unknown";

export interface HealthIndicator {
  key: string;
  label: string;
  tone: HealthTone;
  detail: string;
}

export interface ControlCenterSnapshot {
  generatedAt: string;
  system: HealthIndicator[];
  offline: {
    online: boolean;
    localStorageBytes: number;
    pendingTxns: number;
    pendingFiles: number;
    lastActivityAt: string | null;
  };
  sync: {
    pending: number;
    succeeded: number;
    failed: number;
    conflicts: number;
    lastSyncAt: string | null;
    queueSize: number;
  };
  backup: HealthReport;
  security: {
    devices: number;
    trustedDevices: number;
    revokedDevices: number;
    recentAuthEvents: number;
    lastEventAt: string | null;
  };
  license: {
    plan: string | null;
    status: string;
    daysUntilExpiry: number;
    graceRemaining: number;
    installations: number;
    activeUsers: number;
  };
}

async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try { return await p; } catch { return fallback; }
}

export async function collectSnapshot(companyId: string): Promise<ControlCenterSnapshot> {
  const online = typeof navigator === "undefined" ? true : navigator.onLine;

  const [queue, logs, conflicts, backupHealth, storageStats, fileStats] = await Promise.all([
    safe(offlineTxnQueue.list(companyId), []),
    safe(syncLog.list(companyId, 200), []),
    safe(conflictStore.list(companyId), []),
    safe(disasterRecovery.healthCheck(companyId), {
      storageAvailable: false, backupCount: 0, corruptCount: 0,
      pendingSyncCount: 0, failedSyncCount: 0, conflictCount: 0,
      lastBackupAt: null, lastSyncAt: null,
    } as HealthReport),
    safe(offlineStorage.stats(companyId), { pendingSync: 0, failed: 0, conflicts: 0, lastSyncAt: null } as any),
    safe(computeFileStats(companyId), { pendingUpload: 0, totalBytes: 0, totalFiles: 0 } as any),
  ]);

  const pendingTxns = queue.filter((t) => t.status === "pending_sync").length;
  const failed = queue.filter((t) => t.status === "failed").length;
  const succeeded = logs.filter((l) => l.outcome === "success").length;
  const lastActivity = queue[0]?.updatedAt ?? queue[0]?.createdAt ?? null;

  const devices = listDevices();
  const authEvents = authAudit();
  const license = currentLicense();
  const validation = validateLicense({ online });
  const usage = licenseUsage();

  const system: HealthIndicator[] = [
    { key: "app", label: "Application", tone: "ok", detail: "HesabYaar ERP v1.8.9" },
    { key: "db", label: "Database", tone: backupHealth.storageAvailable ? "ok" : "warn",
      detail: backupHealth.storageAvailable ? "Local store operational" : "Local storage unavailable" },
    { key: "storage", label: "Storage", tone: fileStats.pendingUpload > 20 ? "warn" : "ok",
      detail: `${fileStats.totalFiles ?? 0} files · ${formatBytes(fileStats.totalBytes ?? 0)}` },
    { key: "sync", label: "Sync", tone: failed > 0 ? "warn" : conflicts.length > 0 ? "warn" : "ok",
      detail: `${pendingTxns} pending · ${failed} failed · ${conflicts.length} conflicts` },
    { key: "backup", label: "Backup", tone: backupHealth.backupCount === 0 ? "warn" : backupHealth.corruptCount > 0 ? "critical" : "ok",
      detail: backupHealth.lastBackupAt
        ? `Last backup ${new Date(backupHealth.lastBackupAt).toLocaleString()}`
        : "No backups yet" },
    { key: "license", label: "License",
      tone: validation.status === "active" ? "ok" : validation.status === "grace" ? "warn" : "critical",
      detail: license ? `${license.plan} · ${validation.status}` : "No license installed" },
    { key: "security", label: "Security", tone: "ok",
      detail: `${devices.length} devices · ${authEvents.length} recent auth events` },
    { key: "health-check", label: "Last Health Check", tone: "ok",
      detail: new Date().toLocaleString() },
  ];

  return {
    generatedAt: new Date().toISOString(),
    system,
    offline: {
      online,
      localStorageBytes: fileStats.totalBytes ?? 0,
      pendingTxns,
      pendingFiles: fileStats.pendingUpload ?? 0,
      lastActivityAt: lastActivity,
    },
    sync: {
      pending: pendingTxns,
      succeeded,
      failed,
      conflicts: conflicts.length,
      lastSyncAt: backupHealth.lastSyncAt,
      queueSize: queue.length,
    },
    backup: backupHealth,
    security: {
      devices: devices.length,
      trustedDevices: devices.filter((d) => d.trusted).length,
      revokedDevices: devices.filter((d) => d.revoked).length,
      recentAuthEvents: authEvents.length,
      lastEventAt: authEvents[0]?.at ?? null,
    },
    license: {
      plan: license?.plan ?? null,
      status: validation.status,
      daysUntilExpiry: validation.daysUntilExpiry,
      graceRemaining: validation.graceRemainingDays,
      installations: listInstallations().length,
      activeUsers: usage.users,
    },
  };
}

// ---------- Roles & Permissions (presentation) ----------
export type AdminRole =
  | "owner"
  | "system-administrator"
  | "administrator"
  | "manager"
  | "custom";

export type AdminPermission =
  | "view"
  | "create"
  | "modify"
  | "restore"
  | "approve"
  | "manage";

export interface RoleDefinition {
  role: AdminRole;
  label: string;
  description: string;
  permissions: AdminPermission[];
}

export const DEFAULT_ROLES: RoleDefinition[] = [
  { role: "owner", label: "Owner", description: "Full unrestricted access, license and billing.",
    permissions: ["view", "create", "modify", "restore", "approve", "manage"] },
  { role: "system-administrator", label: "System Administrator", description: "Operations, security, sync, backup, licensing.",
    permissions: ["view", "create", "modify", "restore", "approve", "manage"] },
  { role: "administrator", label: "Administrator", description: "Day-to-day administration excluding license/billing.",
    permissions: ["view", "create", "modify", "approve"] },
  { role: "manager", label: "Manager", description: "Departmental oversight and approvals.",
    permissions: ["view", "approve"] },
  { role: "custom", label: "Custom Role", description: "Granular, per-organization roles.",
    permissions: ["view"] },
];

export function roleHas(role: RoleDefinition, permission: AdminPermission): boolean {
  return role.permissions.includes(permission);
}

// ---------- Operational Notifications ----------
export type NotificationLevel = "info" | "warning" | "critical";
export type NotificationKind =
  | "backup-failed"
  | "sync-failed"
  | "license-expiring"
  | "storage-low"
  | "security-event"
  | "conflict-detected";

export interface OperationalNotification {
  id: string;
  kind: NotificationKind;
  level: NotificationLevel;
  title: string;
  detail: string;
  at: string;
}

export function deriveNotifications(snap: ControlCenterSnapshot): OperationalNotification[] {
  const out: OperationalNotification[] = [];
  const now = new Date().toISOString();
  const push = (n: Omit<OperationalNotification, "id" | "at">) =>
    out.push({ ...n, id: `${n.kind}_${out.length}`, at: now });

  if (snap.sync.failed > 0) {
    push({ kind: "sync-failed", level: "warning",
      title: "Sync items failing",
      detail: `${snap.sync.failed} transaction(s) failed to sync. Retry from the Sync Center.` });
  }
  if (snap.sync.conflicts > 0) {
    push({ kind: "conflict-detected", level: "warning",
      title: "Conflicts detected",
      detail: `${snap.sync.conflicts} unresolved conflict(s). Open the Conflict Center.` });
  }
  if (snap.backup.backupCount === 0) {
    push({ kind: "backup-failed", level: "warning",
      title: "No backups on record",
      detail: "Create your first backup from Backup & Recovery." });
  } else if (snap.backup.corruptCount > 0) {
    push({ kind: "backup-failed", level: "critical",
      title: "Corrupt backups detected",
      detail: `${snap.backup.corruptCount} backup(s) failed integrity checks.` });
  }
  if (snap.license.status === "grace") {
    push({ kind: "license-expiring", level: "warning",
      title: "License in grace period",
      detail: `Grace remaining: ${snap.license.graceRemaining} day(s).` });
  } else if (snap.license.status === "expired" || snap.license.status === "invalid") {
    push({ kind: "license-expiring", level: "critical",
      title: "License requires attention",
      detail: `Current status: ${snap.license.status.toUpperCase()}.` });
  } else if (snap.license.daysUntilExpiry >= 0 && snap.license.daysUntilExpiry <= 14) {
    push({ kind: "license-expiring", level: "info",
      title: "License expiring soon",
      detail: `Expires in ${snap.license.daysUntilExpiry} day(s).` });
  }
  if (snap.offline.localStorageBytes > 500 * 1024 * 1024) {
    push({ kind: "storage-low", level: "warning",
      title: "Local storage growing large",
      detail: `${(snap.offline.localStorageBytes / 1024 / 1024).toFixed(1)} MB used locally.` });
  }
  if (snap.security.recentAuthEvents > 0 && snap.security.lastEventAt) {
    push({ kind: "security-event", level: "info",
      title: "Recent security activity",
      detail: `${snap.security.recentAuthEvents} auth event(s). Latest ${new Date(snap.security.lastEventAt).toLocaleString()}.` });
  }
  return out;
}

// ---------- Unified search (client-side, small scale) ----------
export interface SearchHit {
  category: "logs" | "transactions" | "devices" | "backups" | "sync" | "security";
  id: string;
  label: string;
  detail: string;
  at?: string | null;
}

export async function unifiedSearch(companyId: string, query: string): Promise<SearchHit[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];
  const [queue, logs, conflicts, backups] = await Promise.all([
    safe(offlineTxnQueue.list(companyId), []),
    safe(syncLog.list(companyId, 500), []),
    safe(conflictStore.list(companyId), []),
    safe(backupEngine.list(companyId), []),
  ]);
  const devices = listDevices();
  const authEvents = authAudit();
  const licEvents = licenseAudit();

  const match = (s: unknown) => typeof s === "string" && s.toLowerCase().includes(q);

  for (const t of queue) {
    if (match(t.txnId) || match(t.kind) || match(t.header?.reference) || match(t.status)) {
      hits.push({ category: "transactions", id: t.txnId,
        label: `${t.kind} · ${t.status}`,
        detail: t.header?.reference ?? t.txnId, at: t.updatedAt ?? t.createdAt });
    }
  }
  for (const l of logs) {
    if (match(l.txnId) || match(l.outcome) || match(l.message)) {
      hits.push({ category: "sync", id: l.id ?? l.txnId ?? String(l.createdAt),
        label: `${l.outcome} · ${l.txnKind ?? ""}`,
        detail: l.message ?? l.txnId ?? "", at: l.createdAt });
    }
  }
  for (const c of conflicts) {
    if (match(c.id) || match(c.recordType) || match(c.status)) {
      hits.push({ category: "logs", id: c.id,
        label: `Conflict · ${c.recordType}`,
        detail: `${c.status} · ${c.kind}`, at: c.createdAt });
    }
  }
  for (const b of backups) {
    if (match(b.id) || match(b.type) || match(b.location) || match(b.health)) {
      hits.push({ category: "backups", id: b.id,
        label: `Backup · ${b.type}`,
        detail: `${b.health} · ${b.location}`, at: b.createdAt });
    }
  }
  for (const d of devices) {
    if (match(d.id) || match(d.name) || match(d.userAgent)) {
      hits.push({ category: "devices", id: d.id,
        label: d.name ?? d.id,
        detail: `${d.trusted ? "trusted" : "untrusted"}${d.revoked ? " · revoked" : ""}`,
        at: d.lastActiveAt });
    }
  }
  for (const e of [...authEvents, ...licEvents]) {
    if (match((e as any).action) || match((e as any).detail)) {
      hits.push({ category: "security", id: (e as any).id,
        label: (e as any).action,
        detail: (e as any).detail ?? "", at: (e as any).at });
    }
  }
  return hits.slice(0, 100);
}
