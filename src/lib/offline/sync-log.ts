/**
 * Enterprise Sync Engine (v1.8.3)
 * Local sync-log records. Persists sync attempts, outcomes and errors so
 * administrators have an auditable history without touching server tables.
 */
import { offlineStorage, newLocalId } from "./storage";
import type { OfflineRecord } from "./types";

const ENTITY = "sync_log";

export type SyncLogOutcome = "success" | "failure" | "conflict" | "cancelled" | "info";

export interface SyncLogEntry {
  id: string;
  companyId: string;
  branchId?: string | null;
  userId?: string | null;
  txnId?: string;
  txnKind?: string;
  outcome: SyncLogOutcome;
  message: string;
  createdAt: string;
}

function toRecord(entry: SyncLogEntry): OfflineRecord<SyncLogEntry> {
  return {
    meta: {
      localId: entry.id,
      companyId: entry.companyId,
      branchId: entry.branchId ?? null,
      userId: entry.userId ?? null,
      entity: ENTITY,
      state: "synced",
      version: 1,
      createdAt: entry.createdAt,
      updatedAt: entry.createdAt,
      syncedAt: entry.createdAt,
    },
    data: entry,
  };
}

export const syncLog = {
  async append(entry: Omit<SyncLogEntry, "id" | "createdAt"> & { createdAt?: string }): Promise<SyncLogEntry> {
    const full: SyncLogEntry = {
      id: newLocalId(),
      createdAt: entry.createdAt ?? new Date().toISOString(),
      ...entry,
    };
    await offlineStorage.put(ENTITY, toRecord(full));
    return full;
  },
  async list(companyId: string, limit = 200): Promise<SyncLogEntry[]> {
    const rows = await offlineStorage.list<SyncLogEntry>(ENTITY, companyId);
    return rows
      .map((r) => r.data)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .slice(0, limit);
  },
  async clear(companyId: string): Promise<void> {
    const rows = await offlineStorage.list<SyncLogEntry>(ENTITY, companyId);
    await Promise.all(rows.map((r) => offlineStorage.delete(ENTITY, companyId, r.meta.localId)));
  },
};
