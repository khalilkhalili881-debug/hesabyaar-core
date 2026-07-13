/**
 * Offline-First Foundation (v1.8.1)
 * Secure local storage abstraction.
 *
 * Strategy:
 *  - Uses IndexedDB when available (durable, large capacity).
 *  - Falls back to localStorage in-memory shim during SSR.
 *  - All keys are namespaced by company + entity for tenant isolation.
 *
 * This is presentation-layer plumbing. No business logic runs here.
 */

import type { OfflineRecord, OfflineEntity, CacheStats } from "./types";

const DB_NAME = "hesabyaar_offline";
const DB_VERSION = 1;
const STORE = "records";

function isBrowser() {
  return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}

function scopeKey(companyId: string, entity: OfflineEntity | string, localId: string) {
  return `${companyId}::${entity}::${localId}`;
}

async function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "key" });
        store.createIndex("by_company_entity", ["companyId", "entity"], { unique: false });
        store.createIndex("by_state", "state", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function withStore<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => Promise<T> | T): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const store = tx.objectStore(STORE);
    Promise.resolve(fn(store))
      .then((result) => {
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error);
      })
      .catch(reject);
  });
}

interface StoredRow {
  key: string;
  companyId: string;
  entity: string;
  state: string;
  record: OfflineRecord;
}

export const offlineStorage = {
  available(): boolean {
    return isBrowser();
  },

  async put<T>(entity: OfflineEntity | string, record: OfflineRecord<T>): Promise<void> {
    if (!isBrowser()) return;
    const row: StoredRow = {
      key: scopeKey(record.meta.companyId, entity, record.meta.localId),
      companyId: record.meta.companyId,
      entity,
      state: record.meta.state,
      record: record as OfflineRecord,
    };
    await withStore("readwrite", (store) => {
      store.put(row);
    });
  },

  async get<T>(entity: OfflineEntity | string, companyId: string, localId: string): Promise<OfflineRecord<T> | null> {
    if (!isBrowser()) return null;
    return withStore("readonly", (store) =>
      new Promise<OfflineRecord<T> | null>((resolve, reject) => {
        const req = store.get(scopeKey(companyId, entity, localId));
        req.onsuccess = () => resolve(((req.result as StoredRow | undefined)?.record as OfflineRecord<T>) ?? null);
        req.onerror = () => reject(req.error);
      })
    );
  },

  async list<T>(entity: OfflineEntity | string, companyId: string): Promise<OfflineRecord<T>[]> {
    if (!isBrowser()) return [];
    return withStore("readonly", (store) =>
      new Promise<OfflineRecord<T>[]>((resolve, reject) => {
        const idx = store.index("by_company_entity");
        const req = idx.getAll([companyId, entity]);
        req.onsuccess = () => resolve(((req.result as StoredRow[]) ?? []).map((r) => r.record as OfflineRecord<T>));
        req.onerror = () => reject(req.error);
      })
    );
  },

  async delete(entity: OfflineEntity | string, companyId: string, localId: string): Promise<void> {
    if (!isBrowser()) return;
    await withStore("readwrite", (store) => {
      store.delete(scopeKey(companyId, entity, localId));
    });
  },

  async clearCompany(companyId: string): Promise<void> {
    if (!isBrowser()) return;
    await withStore("readwrite", (store) =>
      new Promise<void>((resolve, reject) => {
        const req = store.openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (!cursor) return resolve();
          if ((cursor.value as StoredRow).companyId === companyId) cursor.delete();
          cursor.continue();
        };
        req.onerror = () => reject(req.error);
      })
    );
  },

  async clearAll(): Promise<void> {
    if (!isBrowser()) return;
    await withStore("readwrite", (store) => {
      store.clear();
    });
  },

  async stats(companyId?: string): Promise<CacheStats> {
    if (!isBrowser()) {
      return { totalRecords: 0, pendingSync: 0, conflicts: 0, failed: 0, approximateBytes: 0, lastSyncAt: null };
    }
    return withStore("readonly", (store) =>
      new Promise<CacheStats>((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => {
          const rows = ((req.result as StoredRow[]) ?? []).filter(
            (r) => !companyId || r.companyId === companyId
          );
          let bytes = 0;
          let pending = 0;
          let conflicts = 0;
          let failed = 0;
          let lastSyncAt: string | null = null;
          for (const r of rows) {
            try {
              bytes += JSON.stringify(r.record).length;
            } catch {
              /* ignore */
            }
            if (r.state === "pending_sync" || r.state === "created_local" || r.state === "updated_local") pending++;
            if (r.state === "conflict") conflicts++;
            if (r.state === "sync_failed") failed++;
            const t = r.record.meta.syncedAt;
            if (t && (!lastSyncAt || t > lastSyncAt)) lastSyncAt = t;
          }
          resolve({
            totalRecords: rows.length,
            pendingSync: pending,
            conflicts,
            failed,
            approximateBytes: bytes,
            lastSyncAt,
          });
        };
        req.onerror = () => reject(req.error);
      })
    );
  },
};

/** Convenience: generate a stable local id (UUID v4-ish, no external dep). */
export function newLocalId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return "loc_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}
