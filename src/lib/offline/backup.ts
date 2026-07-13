/**
 * Enterprise Backup & Disaster Recovery System (v1.8.5)
 *
 * Presentation/infrastructure only. Snapshots the local offline stack
 * (offline settings, offline transaction queue, sync log, conflict records,
 * user offline preferences) into portable, checksum-protected bundles.
 *
 * Never reads from or writes to certified server tables. Cloud backup
 * targets are prepared but not connected — this release covers Local
 * backup and prepares Cloud/Scheduled backup for a future integration.
 */
import { offlineStorage, newLocalId } from "./storage";
import { syncLog } from "./sync-log";
import { loadOfflineSettings } from "./settings";

const META_ENTITY = "backup_meta";
const PAYLOAD_ENTITY = "backup_payload";

export const BACKUP_FORMAT_VERSION = 1;

export type BackupType = "full" | "incremental" | "manual" | "scheduled";
export type BackupHealth = "healthy" | "warning" | "corrupt" | "unknown";
export type BackupLocation = "local" | "cloud" | "download";
export type BackupFrequency = "off" | "daily" | "weekly" | "monthly" | "custom";

export interface BackupScope {
  companyData: boolean;
  branchData: boolean;
  customers: boolean;
  suppliers: boolean;
  products: boolean;
  inventory: boolean;
  transactions: boolean;
  offlineQueue: boolean;
  syncHistory: boolean;
  conflicts: boolean;
  auditLogs: boolean;
  settings: boolean;
  userPreferences: boolean;
}

export const DEFAULT_BACKUP_SCOPE: BackupScope = {
  companyData: true,
  branchData: true,
  customers: true,
  suppliers: true,
  products: true,
  inventory: true,
  transactions: true,
  offlineQueue: true,
  syncHistory: true,
  conflicts: true,
  auditLogs: true,
  settings: true,
  userPreferences: true,
};

export interface BackupRetentionPolicy {
  /** Keep only the most recent N backups. */
  keepLastN: number;
  /** Days after which older-than backups are automatically removed. */
  maxAgeDays: number;
}

export const DEFAULT_RETENTION: BackupRetentionPolicy = {
  keepLastN: 20,
  maxAgeDays: 90,
};

export interface BackupSchedule {
  enabled: boolean;
  frequency: BackupFrequency;
  /** Optional cron-like human hint (documentation only). */
  customHint?: string;
  storageLocation: BackupLocation;
}

export const DEFAULT_SCHEDULE: BackupSchedule = {
  enabled: false,
  frequency: "daily",
  storageLocation: "local",
};

export interface BackupMeta {
  id: string;
  companyId: string;
  branchId?: string | null;
  createdAt: string;
  createdBy?: string | null;
  type: BackupType;
  location: BackupLocation;
  scope: BackupScope;
  sizeBytes: number;
  entityCounts: Record<string, number>;
  checksum: string;
  formatVersion: number;
  health: BackupHealth;
  note?: string;
}

export interface BackupPayload {
  id: string;
  companyId: string;
  createdAt: string;
  formatVersion: number;
  scope: BackupScope;
  data: Record<string, unknown[]>;
}

export interface BackupPreview {
  meta: BackupMeta;
  entities: { entity: string; count: number }[];
  checksumOk: boolean;
  formatOk: boolean;
  companyMatches: boolean;
}

/* ------------------------------------------------------------------ */
/* Local storage layer                                                 */
/* ------------------------------------------------------------------ */

function toRow<T>(entity: string, id: string, companyId: string, value: T) {
  return {
    meta: {
      localId: id,
      companyId,
      branchId: null,
      userId: null,
      entity,
      state: "synced" as const,
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      syncedAt: new Date().toISOString(),
    },
    data: value,
  };
}

/* ------------------------------------------------------------------ */
/* Checksum                                                            */
/* ------------------------------------------------------------------ */

/** Simple FNV-1a 32-bit checksum (deterministic, no crypto dependency). */
export function checksum(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = (hash + ((hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24))) >>> 0;
  }
  return ("00000000" + hash.toString(16)).slice(-8);
}

/* ------------------------------------------------------------------ */
/* Snapshot builder                                                    */
/* ------------------------------------------------------------------ */

const SCOPE_TO_ENTITIES: Array<[keyof BackupScope, string[]]> = [
  ["offlineQueue", ["offline_txn"]],
  ["syncHistory", ["sync_log"]],
  ["conflicts", ["conflict"]],
  ["auditLogs", ["audit_local"]],
  ["settings", ["__settings__"]],
  ["userPreferences", ["__user_prefs__"]],
  ["companyData", ["cache_company"]],
  ["branchData", ["cache_branch"]],
  ["customers", ["cache_customer"]],
  ["suppliers", ["cache_supplier"]],
  ["products", ["cache_product"]],
  ["inventory", ["cache_inventory"]],
  ["transactions", ["cache_transaction"]],
];

async function collectEntity(entity: string, companyId: string): Promise<unknown[]> {
  if (entity === "__settings__") {
    try {
      return [loadOfflineSettings()];
    } catch {
      return [];
    }
  }
  if (entity === "__user_prefs__") {
    if (typeof window === "undefined") return [];
    const out: Record<string, unknown> = {};
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (!k) continue;
      if (k.startsWith("hesabyaar.") || k.startsWith("hesabyaar:")) {
        out[k] = window.localStorage.getItem(k);
      }
    }
    return [out];
  }
  const rows = await offlineStorage.list<unknown>(entity, companyId);
  return rows.map((r) => r.data);
}

export async function collectSnapshot(
  companyId: string,
  scope: BackupScope,
): Promise<{ data: Record<string, unknown[]>; counts: Record<string, number> }> {
  const data: Record<string, unknown[]> = {};
  const counts: Record<string, number> = {};
  for (const [key, entities] of SCOPE_TO_ENTITIES) {
    if (!scope[key]) continue;
    for (const entity of entities) {
      const rows = await collectEntity(entity, companyId);
      if (rows.length === 0) continue;
      data[entity] = rows;
      counts[entity] = rows.length;
    }
  }
  return { data, counts };
}

/* ------------------------------------------------------------------ */
/* Backup engine                                                       */
/* ------------------------------------------------------------------ */

export interface CreateBackupInput {
  companyId: string;
  branchId?: string | null;
  createdBy?: string | null;
  type?: BackupType;
  location?: BackupLocation;
  scope?: Partial<BackupScope>;
  note?: string;
}

export const backupEngine = {
  async create(input: CreateBackupInput): Promise<BackupMeta> {
    const scope: BackupScope = { ...DEFAULT_BACKUP_SCOPE, ...(input.scope ?? {}) };
    const type: BackupType = input.type ?? "manual";
    const location: BackupLocation = input.location ?? "local";
    const { data, counts } = await collectSnapshot(input.companyId, scope);
    const payload: BackupPayload = {
      id: newLocalId(),
      companyId: input.companyId,
      createdAt: new Date().toISOString(),
      formatVersion: BACKUP_FORMAT_VERSION,
      scope,
      data,
    };
    const serialized = JSON.stringify(payload);
    const meta: BackupMeta = {
      id: payload.id,
      companyId: input.companyId,
      branchId: input.branchId ?? null,
      createdAt: payload.createdAt,
      createdBy: input.createdBy ?? null,
      type,
      location,
      scope,
      sizeBytes: serialized.length,
      entityCounts: counts,
      checksum: checksum(serialized),
      formatVersion: BACKUP_FORMAT_VERSION,
      health: "healthy",
      note: input.note,
    };
    await offlineStorage.put(META_ENTITY, toRow(META_ENTITY, meta.id, input.companyId, meta));
    await offlineStorage.put(PAYLOAD_ENTITY, toRow(PAYLOAD_ENTITY, meta.id, input.companyId, payload));
    await syncLog.append({
      companyId: input.companyId,
      branchId: input.branchId ?? null,
      userId: input.createdBy ?? null,
      txnKind: "backup",
      outcome: "success",
      message: `Backup ${meta.id.slice(0, 8)} created (${type}, ${meta.sizeBytes} bytes)`,
    });
    return meta;
  },

  async list(companyId: string): Promise<BackupMeta[]> {
    const rows = await offlineStorage.list<BackupMeta>(META_ENTITY, companyId);
    return rows.map((r) => r.data).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },

  async get(companyId: string, id: string): Promise<{ meta: BackupMeta; payload: BackupPayload } | null> {
    const meta = await offlineStorage.get<BackupMeta>(META_ENTITY, companyId, id);
    const payload = await offlineStorage.get<BackupPayload>(PAYLOAD_ENTITY, companyId, id);
    if (!meta || !payload) return null;
    return { meta: meta.data, payload: payload.data };
  },

  async remove(companyId: string, id: string, actor?: string | null): Promise<void> {
    await offlineStorage.delete(META_ENTITY, companyId, id);
    await offlineStorage.delete(PAYLOAD_ENTITY, companyId, id);
    await syncLog.append({
      companyId,
      userId: actor ?? null,
      txnKind: "backup",
      outcome: "info",
      message: `Backup ${id.slice(0, 8)} deleted`,
    });
  },

  async verify(companyId: string, id: string): Promise<BackupPreview | null> {
    const bundle = await backupEngine.get(companyId, id);
    if (!bundle) return null;
    const serialized = JSON.stringify(bundle.payload);
    const currentChecksum = checksum(serialized);
    const checksumOk = currentChecksum === bundle.meta.checksum;
    const formatOk = bundle.payload.formatVersion === BACKUP_FORMAT_VERSION;
    const companyMatches = bundle.payload.companyId === companyId;
    if (!checksumOk || !formatOk || !companyMatches) {
      bundle.meta.health = "corrupt";
      await offlineStorage.put(META_ENTITY, toRow(META_ENTITY, bundle.meta.id, companyId, bundle.meta));
    }
    return {
      meta: bundle.meta,
      entities: Object.entries(bundle.payload.data).map(([entity, rows]) => ({ entity, count: rows.length })),
      checksumOk,
      formatOk,
      companyMatches,
    };
  },

  async downloadBlob(companyId: string, id: string): Promise<Blob | null> {
    const bundle = await backupEngine.get(companyId, id);
    if (!bundle) return null;
    const envelope = {
      product: "HesabYaar",
      release: "v1.8.5",
      exportedAt: new Date().toISOString(),
      meta: bundle.meta,
      payload: bundle.payload,
    };
    return new Blob([JSON.stringify(envelope, null, 2)], { type: "application/json" });
  },

  async restore(
    companyId: string,
    id: string,
    opts?: { dryRun?: boolean; actor?: string | null },
  ): Promise<{ ok: boolean; restored: Record<string, number>; safeSnapshotId?: string; error?: string }> {
    const bundle = await backupEngine.get(companyId, id);
    if (!bundle) return { ok: false, restored: {}, error: "Backup not found" };

    // Integrity gate
    const verification = await backupEngine.verify(companyId, id);
    if (!verification || !verification.checksumOk || !verification.formatOk || !verification.companyMatches) {
      return { ok: false, restored: {}, error: "Backup failed integrity checks" };
    }

    const restored: Record<string, number> = {};
    if (opts?.dryRun) {
      for (const [entity, rows] of Object.entries(bundle.payload.data)) restored[entity] = rows.length;
      return { ok: true, restored };
    }

    // Rollback protection: take a safe snapshot of the CURRENT state first.
    const safeSnapshot = await backupEngine.create({
      companyId,
      createdBy: opts?.actor ?? null,
      type: "manual",
      location: "local",
      note: `Auto safe-snapshot before restoring ${id.slice(0, 8)}`,
    });

    try {
      for (const [entity, rows] of Object.entries(bundle.payload.data)) {
        if (entity === "__settings__" || entity === "__user_prefs__") continue; // preferences restored separately
        for (const data of rows) {
          const record = data as { meta?: { localId?: string } } | Record<string, unknown>;
          const localId =
            (record as { meta?: { localId?: string } }).meta?.localId ??
            (record as { id?: string; txnId?: string }).id ??
            (record as { txnId?: string }).txnId ??
            newLocalId();
          await offlineStorage.put(entity, {
            meta: {
              localId,
              companyId,
              branchId: null,
              userId: null,
              entity,
              state: "synced",
              version: 1,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              syncedAt: new Date().toISOString(),
            },
            data,
          });
        }
        restored[entity] = rows.length;
      }
      await syncLog.append({
        companyId,
        userId: opts?.actor ?? null,
        txnKind: "backup",
        outcome: "success",
        message: `Restored backup ${id.slice(0, 8)} (safe snapshot ${safeSnapshot.id.slice(0, 8)})`,
      });
      return { ok: true, restored, safeSnapshotId: safeSnapshot.id };
    } catch (e) {
      await syncLog.append({
        companyId,
        userId: opts?.actor ?? null,
        txnKind: "backup",
        outcome: "failure",
        message: `Restore failed for ${id.slice(0, 8)} — ${e instanceof Error ? e.message : "unknown"}`,
      });
      return { ok: false, restored, error: e instanceof Error ? e.message : "Restore failed", safeSnapshotId: safeSnapshot.id };
    }
  },

  async applyRetention(companyId: string, policy: BackupRetentionPolicy): Promise<number> {
    const rows = await backupEngine.list(companyId);
    const cutoff = Date.now() - policy.maxAgeDays * 24 * 60 * 60 * 1000;
    const keep = new Set(rows.slice(0, Math.max(0, policy.keepLastN)).map((r) => r.id));
    let removed = 0;
    for (const meta of rows) {
      const tooOld = new Date(meta.createdAt).getTime() < cutoff;
      const overCount = !keep.has(meta.id);
      if (tooOld || overCount) {
        await backupEngine.remove(companyId, meta.id);
        removed++;
      }
    }
    return removed;
  },
};

/* ------------------------------------------------------------------ */
/* Disaster recovery helpers                                           */
/* ------------------------------------------------------------------ */

export interface HealthReport {
  storageAvailable: boolean;
  backupCount: number;
  corruptCount: number;
  pendingSyncCount: number;
  failedSyncCount: number;
  conflictCount: number;
  lastBackupAt: string | null;
  lastSyncAt: string | null;
}

export const disasterRecovery = {
  async healthCheck(companyId: string): Promise<HealthReport> {
    const [backups, stats] = await Promise.all([backupEngine.list(companyId), offlineStorage.stats(companyId)]);
    const corrupt = backups.filter((b) => b.health === "corrupt").length;
    return {
      storageAvailable: offlineStorage.available(),
      backupCount: backups.length,
      corruptCount: corrupt,
      pendingSyncCount: stats.pendingSync,
      failedSyncCount: stats.failed,
      conflictCount: stats.conflicts,
      lastBackupAt: backups[0]?.createdAt ?? null,
      lastSyncAt: stats.lastSyncAt ?? null,
    };
  },

  async rebuildIndex(companyId: string): Promise<{ scanned: number; healed: number }> {
    // Re-verify every backup and update health flag.
    const rows = await backupEngine.list(companyId);
    let healed = 0;
    for (const b of rows) {
      const v = await backupEngine.verify(companyId, b.id);
      if (v?.checksumOk && v?.formatOk && v?.companyMatches) healed++;
    }
    return { scanned: rows.length, healed };
  },

  async repairLocalStorage(companyId: string): Promise<{ removed: number }> {
    // Remove corrupt backups whose payload no longer parses / matches.
    const rows = await backupEngine.list(companyId);
    let removed = 0;
    for (const b of rows) {
      const v = await backupEngine.verify(companyId, b.id);
      if (!v || !v.checksumOk || !v.formatOk || !v.companyMatches) {
        await backupEngine.remove(companyId, b.id);
        removed++;
      }
    }
    return { removed };
  },

  async emergencyExport(companyId: string): Promise<Blob> {
    const scope = DEFAULT_BACKUP_SCOPE;
    const { data, counts } = await collectSnapshot(companyId, scope);
    const envelope = {
      product: "HesabYaar",
      release: "v1.8.5",
      exportedAt: new Date().toISOString(),
      kind: "emergency_export",
      companyId,
      counts,
      data,
    };
    return new Blob([JSON.stringify(envelope, null, 2)], { type: "application/json" });
  },
};

/* ------------------------------------------------------------------ */
/* Backup preferences (schedule + retention) — localStorage-backed      */
/* ------------------------------------------------------------------ */

const PREF_KEY = "hesabyaar.backup.prefs.v1";

export interface BackupPreferences {
  schedule: BackupSchedule;
  retention: BackupRetentionPolicy;
  scope: BackupScope;
}

export const DEFAULT_BACKUP_PREFERENCES: BackupPreferences = {
  schedule: DEFAULT_SCHEDULE,
  retention: DEFAULT_RETENTION,
  scope: DEFAULT_BACKUP_SCOPE,
};

export function loadBackupPreferences(): BackupPreferences {
  if (typeof window === "undefined") return DEFAULT_BACKUP_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREF_KEY);
    if (!raw) return DEFAULT_BACKUP_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<BackupPreferences>;
    return {
      schedule: { ...DEFAULT_SCHEDULE, ...(parsed.schedule ?? {}) },
      retention: { ...DEFAULT_RETENTION, ...(parsed.retention ?? {}) },
      scope: { ...DEFAULT_BACKUP_SCOPE, ...(parsed.scope ?? {}) },
    };
  } catch {
    return DEFAULT_BACKUP_PREFERENCES;
  }
}

export function saveBackupPreferences(prefs: BackupPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
  } catch {
    /* ignore quota errors */
  }
}
