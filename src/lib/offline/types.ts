/**
 * Offline-First Foundation (v1.8.1)
 * Type definitions for the local persistence layer.
 *
 * Additive only — no business logic, no server contracts touched.
 */

export type SyncState =
  | "created_local"
  | "updated_local"
  | "synced"
  | "pending_sync"
  | "sync_failed"
  | "conflict"
  | "archived";

export type ConnectivityState = "online" | "offline" | "syncing" | "sync_completed" | "sync_failed";

export interface OfflineRecordMeta {
  /** Client-generated temporary id (UUID v4). Never sent to server as PK. */
  localId: string;
  /** Server id once known (mapped after successful sync). */
  serverId?: string | null;
  /** Company scope — enforces multi-tenant isolation locally. */
  companyId: string;
  /** Optional branch scope. */
  branchId?: string | null;
  /** Owning user id (for local session isolation). */
  userId?: string | null;
  /** Logical entity name (e.g. "products", "customers"). */
  entity: string;
  /** Sync lifecycle state. */
  state: SyncState;
  /** Monotonic local version for optimistic concurrency. */
  version: number;
  /** ISO timestamps. */
  createdAt: string;
  updatedAt: string;
  /** Last successful sync ISO timestamp. */
  syncedAt?: string | null;
  /** Last sync error message (if any). */
  lastError?: string | null;
}

export interface OfflineRecord<T = unknown> {
  meta: OfflineRecordMeta;
  data: T;
}

/** Entities the local database is prepared to mirror. */
export const OFFLINE_ENTITIES = [
  // Master data
  "companies",
  "branches",
  "warehouses",
  "customers",
  "suppliers",
  "products",
  "product_categories",
  "units_of_measure",
  "chart_of_accounts",
  // Transactions
  "sales",
  "purchases",
  "payments",
  "receipts",
  "inventory_movements",
  "journal_references",
] as const;

export type OfflineEntity = (typeof OFFLINE_ENTITIES)[number];

export interface CacheStats {
  totalRecords: number;
  pendingSync: number;
  conflicts: number;
  failed: number;
  approximateBytes: number;
  lastSyncAt?: string | null;
}

export interface OfflineSettings {
  enabled: boolean;
  retentionDays: number;
  autoSync: boolean;
  encryptLocalData: boolean;
}

export const DEFAULT_OFFLINE_SETTINGS: OfflineSettings = {
  enabled: true,
  retentionDays: 30,
  autoSync: true,
  encryptLocalData: false,
};
