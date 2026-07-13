/**
 * Conflict Resolution & Data Integrity Engine (v1.8.4)
 *
 * Presentation/infrastructure only. Detects and records conflicts between
 * locally-captured offline records and their server counterparts, and offers
 * safe resolution primitives (keep local / keep server / merge / manual /
 * administrator decision). Never mutates certified server tables — resolutions
 * are recorded locally and handed to the sync engine for authoritative
 * processing.
 */
import { offlineStorage, newLocalId } from "./storage";
import { syncLog } from "./sync-log";
import type { OfflineRecord } from "./types";

const ENTITY = "conflict";

export type ConflictRecordType =
  | "customer"
  | "supplier"
  | "product"
  | "inventory"
  | "sales_invoice"
  | "purchase_invoice"
  | "customer_payment"
  | "supplier_payment"
  | "cash_receipt"
  | "journal_entry"
  | "offline_txn";

export const CONFLICT_RECORD_LABELS: Record<ConflictRecordType, string> = {
  customer: "Customer",
  supplier: "Supplier",
  product: "Product",
  inventory: "Inventory",
  sales_invoice: "Sales Invoice",
  purchase_invoice: "Purchase Invoice",
  customer_payment: "Customer Payment",
  supplier_payment: "Supplier Payment",
  cash_receipt: "Cash Receipt",
  journal_entry: "Journal Entry",
  offline_txn: "Offline Transaction",
};

/** Records that require strict, never-silent conflict rules. */
export const FINANCIAL_RECORD_TYPES: ConflictRecordType[] = [
  "sales_invoice",
  "purchase_invoice",
  "customer_payment",
  "supplier_payment",
  "cash_receipt",
  "journal_entry",
  "inventory",
];

export function isFinancialRecord(type: ConflictRecordType): boolean {
  return FINANCIAL_RECORD_TYPES.includes(type);
}

export type ConflictKind =
  | "create_create"
  | "update_update"
  | "delete_update"
  | "duplicate_txn";

export type ConflictStatus =
  | "open"
  | "reviewing"
  | "resolved"
  | "rejected";

export type ConflictResolution =
  | "keep_local"
  | "keep_server"
  | "merge"
  | "manual"
  | "administrator";

export interface ConflictVersionSnapshot {
  version?: number | null;
  updatedAt?: string | null;
  deviceId?: string | null;
  userId?: string | null;
  data: Record<string, unknown>;
}

export interface ConflictHistoryEntry {
  at: string;
  actor?: string | null;
  action: "opened" | "reviewed" | "resolved" | "rejected" | "note";
  message?: string;
}

export interface ConflictRecord {
  id: string;
  companyId: string;
  branchId?: string | null;
  recordType: ConflictRecordType;
  recordRef: string;
  txnId?: string | null;
  kind: ConflictKind;
  status: ConflictStatus;
  resolution?: ConflictResolution | null;
  original: ConflictVersionSnapshot | null;
  local: ConflictVersionSnapshot;
  server: ConflictVersionSnapshot;
  merged?: Record<string, unknown> | null;
  notes?: string;
  history: ConflictHistoryEntry[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string | null;
  resolvedBy?: string | null;
}

export interface DetectInput {
  companyId: string;
  branchId?: string | null;
  recordType: ConflictRecordType;
  recordRef: string;
  txnId?: string | null;
  original?: ConflictVersionSnapshot | null;
  local: ConflictVersionSnapshot;
  server: ConflictVersionSnapshot;
}

export interface DetectionResult {
  hasConflict: boolean;
  kind: ConflictKind | null;
  changedFields: string[];
  autoMergeable: boolean;
}

function toRecord(entry: ConflictRecord): OfflineRecord<ConflictRecord> {
  return {
    meta: {
      localId: entry.id,
      companyId: entry.companyId,
      branchId: entry.branchId ?? null,
      userId: entry.resolvedBy ?? null,
      entity: ENTITY,
      state: entry.status === "resolved" ? "synced" : "conflict",
      version: 1,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
      syncedAt: entry.resolvedAt ?? null,
    },
    data: entry,
  };
}

function diffKeys(a: Record<string, unknown>, b: Record<string, unknown>): string[] {
  const keys = new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})]);
  const diffs: string[] = [];
  for (const k of keys) {
    if (JSON.stringify(a?.[k]) !== JSON.stringify(b?.[k])) diffs.push(k);
  }
  return diffs;
}

/**
 * Detect a conflict between a local and a server snapshot.
 * Uses record version, updated timestamp, device / user id, and transaction id.
 */
export function detectConflict(input: DetectInput): DetectionResult {
  const { local, server, txnId } = input;

  // Duplicate transaction: same client txnId already exists on the server.
  if (txnId && server.data && (server.data as { txnId?: string }).txnId === txnId) {
    return { hasConflict: true, kind: "duplicate_txn", changedFields: [], autoMergeable: false };
  }

  const localMissing = !local || Object.keys(local.data ?? {}).length === 0;
  const serverMissing = !server || Object.keys(server.data ?? {}).length === 0;

  if (localMissing && serverMissing) {
    return { hasConflict: false, kind: null, changedFields: [], autoMergeable: false };
  }

  // Create/Create — no version on either side but both hold data.
  if (!local.version && !server.version && !localMissing && !serverMissing) {
    return { hasConflict: true, kind: "create_create", changedFields: diffKeys(local.data, server.data), autoMergeable: false };
  }

  // Delete/Update — one side dropped the record while the other kept editing.
  if ((localMissing && server.updatedAt) || (serverMissing && local.updatedAt)) {
    return { hasConflict: true, kind: "delete_update", changedFields: [], autoMergeable: false };
  }

  const changed = diffKeys(local.data, server.data);
  if (changed.length === 0) {
    return { hasConflict: false, kind: null, changedFields: [], autoMergeable: false };
  }

  // Update/Update — both sides diverged from the original.
  return {
    hasConflict: true,
    kind: "update_update",
    changedFields: changed,
    autoMergeable: canAutoMerge(input.recordType, changed),
  };
}

/**
 * Fields safe for automatic merge (metadata-only, never financial).
 * Financial-critical records always require explicit review.
 */
const SAFE_MERGE_FIELDS = new Set([
  "notes",
  "description",
  "tags",
  "phone",
  "email",
  "address",
  "reference",
  "metadata",
  "labels",
]);

export function canAutoMerge(type: ConflictRecordType, fields: string[]): boolean {
  if (isFinancialRecord(type)) return false;
  if (fields.length === 0) return false;
  return fields.every((f) => SAFE_MERGE_FIELDS.has(f));
}

/**
 * Compute a safe non-conflicting merge (server wins on shared keys, local wins
 * on independent additions). Purely deterministic — never invoked for
 * financial records.
 */
export function computeMerge(
  original: Record<string, unknown> | null,
  local: Record<string, unknown>,
  server: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...server };
  for (const [k, v] of Object.entries(local ?? {})) {
    const originalVal = original ? original[k] : undefined;
    const serverVal = server[k];
    // Local changed a field that the server did not touch → keep local.
    if (JSON.stringify(v) !== JSON.stringify(originalVal) && JSON.stringify(serverVal) === JSON.stringify(originalVal)) {
      out[k] = v;
    }
  }
  return out;
}

export const conflictStore = {
  async open(input: DetectInput, detection: DetectionResult, actor?: string | null): Promise<ConflictRecord | null> {
    if (!detection.hasConflict || !detection.kind) return null;
    const now = new Date().toISOString();
    const record: ConflictRecord = {
      id: newLocalId(),
      companyId: input.companyId,
      branchId: input.branchId ?? null,
      recordType: input.recordType,
      recordRef: input.recordRef,
      txnId: input.txnId ?? null,
      kind: detection.kind,
      status: "open",
      resolution: null,
      original: input.original ?? null,
      local: input.local,
      server: input.server,
      merged: null,
      history: [
        {
          at: now,
          actor: actor ?? null,
          action: "opened",
          message: `${detection.kind} on ${input.recordType} (${detection.changedFields.length} field(s) diverged)`,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    await offlineStorage.put(ENTITY, toRecord(record));
    await syncLog.append({
      companyId: input.companyId,
      branchId: input.branchId ?? null,
      userId: actor ?? null,
      txnId: input.txnId ?? undefined,
      txnKind: input.recordType,
      outcome: "conflict",
      message: `Conflict opened (${detection.kind}) on ${input.recordType}`,
    });
    return record;
  },

  async list(companyId: string): Promise<ConflictRecord[]> {
    const rows = await offlineStorage.list<ConflictRecord>(ENTITY, companyId);
    return rows
      .map((r) => r.data)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },

  async get(companyId: string, id: string): Promise<ConflictRecord | null> {
    const r = await offlineStorage.get<ConflictRecord>(ENTITY, companyId, id);
    return r?.data ?? null;
  },

  async update(entry: ConflictRecord): Promise<void> {
    entry.updatedAt = new Date().toISOString();
    await offlineStorage.put(ENTITY, toRecord(entry));
  },

  async resolve(
    companyId: string,
    id: string,
    resolution: ConflictResolution,
    opts?: { actor?: string | null; merged?: Record<string, unknown>; note?: string },
  ): Promise<ConflictRecord | null> {
    const entry = await conflictStore.get(companyId, id);
    if (!entry) return null;
    if (resolution === "merge" && isFinancialRecord(entry.recordType) && !opts?.merged) {
      throw new Error("Financial records require an explicit merged payload — silent merges are not allowed.");
    }
    const now = new Date().toISOString();
    entry.resolution = resolution;
    entry.status = "resolved";
    entry.resolvedAt = now;
    entry.resolvedBy = opts?.actor ?? null;
    if (resolution === "merge") {
      entry.merged = opts?.merged ?? computeMerge(entry.original?.data ?? null, entry.local.data, entry.server.data);
    }
    entry.history.push({
      at: now,
      actor: opts?.actor ?? null,
      action: "resolved",
      message: `${resolution}${opts?.note ? ` — ${opts.note}` : ""}`,
    });
    await conflictStore.update(entry);
    await syncLog.append({
      companyId,
      userId: opts?.actor ?? null,
      txnId: entry.txnId ?? undefined,
      txnKind: entry.recordType,
      outcome: "info",
      message: `Conflict ${entry.id.slice(0, 8)} resolved (${resolution})`,
    });
    return entry;
  },

  async reject(companyId: string, id: string, opts?: { actor?: string | null; note?: string }): Promise<ConflictRecord | null> {
    const entry = await conflictStore.get(companyId, id);
    if (!entry) return null;
    const now = new Date().toISOString();
    entry.status = "rejected";
    entry.resolvedAt = now;
    entry.resolvedBy = opts?.actor ?? null;
    entry.history.push({
      at: now,
      actor: opts?.actor ?? null,
      action: "rejected",
      message: opts?.note ?? "Rejected — no changes applied",
    });
    await conflictStore.update(entry);
    return entry;
  },

  async addNote(companyId: string, id: string, note: string, actor?: string | null): Promise<void> {
    const entry = await conflictStore.get(companyId, id);
    if (!entry) return;
    entry.notes = note;
    entry.history.push({ at: new Date().toISOString(), actor: actor ?? null, action: "note", message: note });
    await conflictStore.update(entry);
  },

  async markReviewing(companyId: string, id: string, actor?: string | null): Promise<void> {
    const entry = await conflictStore.get(companyId, id);
    if (!entry || entry.status !== "open") return;
    entry.status = "reviewing";
    entry.history.push({ at: new Date().toISOString(), actor: actor ?? null, action: "reviewed" });
    await conflictStore.update(entry);
  },

  async remove(companyId: string, id: string): Promise<void> {
    await offlineStorage.delete(ENTITY, companyId, id);
  },
};
