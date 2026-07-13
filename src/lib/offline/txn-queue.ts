/**
 * Offline Transaction Engine (v1.8.2)
 * Local queue + validation + totals calculator.
 *
 * All persistence goes through the v1.8.1 offline storage layer so tenant
 * isolation, indexing and cache management continue to apply.
 */
import { offlineStorage, newLocalId } from "./storage";
import type { OfflineRecord, SyncState } from "./types";
import {
  OFFLINE_TXN_KINDS,
  type OfflineTxn,
  type OfflineTxnKind,
  type OfflineTxnLine,
  type OfflineTxnStatus,
  type OfflineTxnValidation,
} from "./txn-types";

const ENTITY = "offline_transactions";

function nowIso() {
  return new Date().toISOString();
}

function round(n: number, dp = 2) {
  const f = Math.pow(10, dp);
  return Math.round(n * f) / f;
}

/**
 * Pure totals calculator. Mirrors the shape of the certified trade editor but
 * runs entirely on the client — the server remains authoritative when synced.
 */
export function calcOfflineTotals(lines: OfflineTxnLine[]) {
  let subtotal = 0;
  let discountTotal = 0;
  let taxTotal = 0;
  for (const l of lines) {
    const gross = (Number(l.quantity) || 0) * (Number(l.unitPrice) || 0);
    const discount = ((Number(l.discount) || 0) / 100) * gross;
    const net = gross - discount;
    const tax = ((Number(l.taxRate) || 0) / 100) * net;
    subtotal += gross;
    discountTotal += discount;
    taxTotal += tax;
  }
  const total = subtotal - discountTotal + taxTotal;
  return {
    subtotal: round(subtotal),
    discountTotal: round(discountTotal),
    taxTotal: round(taxTotal),
    total: round(total),
  };
}

export function validateOfflineTxn(txn: OfflineTxn): OfflineTxnValidation {
  const errors: string[] = [];
  if (!txn.companyId) errors.push("Company scope is required.");
  if (!OFFLINE_TXN_KINDS.includes(txn.kind)) errors.push("Unknown transaction type.");

  const needsPartner: OfflineTxnKind[] = [
    "sales_invoice",
    "purchase_invoice",
    "customer_payment",
    "supplier_payment",
    "customer_upsert",
    "supplier_upsert",
  ];
  if (needsPartner.includes(txn.kind) && !txn.header.partnerName && !txn.header.partnerLocalId && !txn.header.partnerServerId) {
    errors.push("Partner (customer/supplier) is required.");
  }

  const needsLines: OfflineTxnKind[] = [
    "sales_invoice",
    "purchase_invoice",
    "stock_movement",
    "stock_transfer",
    "stock_adjustment",
  ];
  if (needsLines.includes(txn.kind)) {
    if (!txn.lines.length) errors.push("At least one line is required.");
    txn.lines.forEach((l, i) => {
      if (!l.description?.trim()) errors.push(`Line ${i + 1}: description is required.`);
      if (!(Number(l.quantity) > 0)) errors.push(`Line ${i + 1}: quantity must be greater than zero.`);
      if (Number(l.unitPrice) < 0) errors.push(`Line ${i + 1}: unit price cannot be negative.`);
    });
  }

  const needsAmount: OfflineTxnKind[] = ["customer_payment", "supplier_payment", "cash_receipt"];
  if (needsAmount.includes(txn.kind) && !(Number(txn.total) > 0)) {
    errors.push("Amount must be greater than zero.");
  }

  return { ok: errors.length === 0, errors };
}

export interface CreateOfflineTxnInput {
  kind: OfflineTxnKind;
  companyId: string;
  branchId?: string | null;
  userId?: string | null;
  header?: OfflineTxn["header"];
  lines?: OfflineTxnLine[];
  status?: OfflineTxnStatus;
}

export function buildOfflineTxn(input: CreateOfflineTxnInput): OfflineTxn {
  const totals = calcOfflineTotals(input.lines ?? []);
  const now = nowIso();
  return {
    txnId: newLocalId(),
    kind: input.kind,
    companyId: input.companyId,
    branchId: input.branchId ?? null,
    userId: input.userId ?? null,
    status: input.status ?? "draft",
    syncState: "created_local",
    header: input.header ?? {},
    lines: input.lines ?? [],
    ...totals,
    createdAt: now,
    updatedAt: now,
    syncedAt: null,
    retryCount: 0,
    lastError: null,
  };
}

function toRecord(txn: OfflineTxn): OfflineRecord<OfflineTxn> {
  return {
    meta: {
      localId: txn.txnId,
      companyId: txn.companyId,
      branchId: txn.branchId ?? null,
      userId: txn.userId ?? null,
      entity: ENTITY,
      state: txn.syncState,
      version: 1,
      createdAt: txn.createdAt,
      updatedAt: txn.updatedAt,
      syncedAt: txn.syncedAt ?? null,
      lastError: txn.lastError ?? null,
    },
    data: txn,
  };
}

export const offlineTxnQueue = {
  entity: ENTITY,

  async save(txn: OfflineTxn): Promise<OfflineTxn> {
    const next: OfflineTxn = { ...txn, updatedAt: nowIso() };
    const recomputed = calcOfflineTotals(next.lines);
    Object.assign(next, recomputed);
    await offlineStorage.put(ENTITY, toRecord(next));
    return next;
  },

  async submit(txn: OfflineTxn): Promise<OfflineTxn> {
    const v = validateOfflineTxn(txn);
    if (!v.ok) {
      const err = v.errors.join(" ");
      throw new Error(err || "Validation failed");
    }
    const nextState: SyncState = "pending_sync";
    const next: OfflineTxn = { ...txn, status: "pending_sync", syncState: nextState, updatedAt: nowIso() };
    await offlineStorage.put(ENTITY, toRecord(next));
    return next;
  },

  async markSyncing(txnId: string, companyId: string): Promise<void> {
    const rec = await offlineStorage.get<OfflineTxn>(ENTITY, companyId, txnId);
    if (!rec) return;
    const next: OfflineTxn = { ...rec.data, status: "syncing", updatedAt: nowIso() };
    await offlineStorage.put(ENTITY, toRecord(next));
  },

  async markSynced(txnId: string, companyId: string): Promise<void> {
    const rec = await offlineStorage.get<OfflineTxn>(ENTITY, companyId, txnId);
    if (!rec) return;
    const now = nowIso();
    const next: OfflineTxn = {
      ...rec.data,
      status: "synced",
      syncState: "synced",
      syncedAt: now,
      updatedAt: now,
      lastError: null,
    };
    await offlineStorage.put(ENTITY, toRecord(next));
  },

  async markFailed(txnId: string, companyId: string, error: string): Promise<void> {
    const rec = await offlineStorage.get<OfflineTxn>(ENTITY, companyId, txnId);
    if (!rec) return;
    const next: OfflineTxn = {
      ...rec.data,
      status: "failed",
      syncState: "sync_failed",
      retryCount: (rec.data.retryCount || 0) + 1,
      lastError: error,
      updatedAt: nowIso(),
    };
    await offlineStorage.put(ENTITY, toRecord(next));
  },

  async markConflict(txnId: string, companyId: string, error: string): Promise<void> {
    const rec = await offlineStorage.get<OfflineTxn>(ENTITY, companyId, txnId);
    if (!rec) return;
    const next: OfflineTxn = {
      ...rec.data,
      status: "conflict",
      syncState: "conflict",
      lastError: error,
      updatedAt: nowIso(),
    };
    await offlineStorage.put(ENTITY, toRecord(next));
  },

  async list(companyId: string): Promise<OfflineTxn[]> {
    const rows = await offlineStorage.list<OfflineTxn>(ENTITY, companyId);
    return rows
      .map((r) => r.data)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },

  async remove(txnId: string, companyId: string): Promise<void> {
    await offlineStorage.delete(ENTITY, companyId, txnId);
  },
};
