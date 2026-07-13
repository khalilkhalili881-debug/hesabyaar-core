/**
 * Offline Transaction Engine (v1.8.2)
 * Types for locally-created business transactions.
 *
 * Additive only. Does not touch the certified accounting or posting engine —
 * these records are captured locally and handed to the sync engine (v1.8.3)
 * for authoritative processing on the server.
 */
import type { SyncState } from "./types";

export type OfflineTxnKind =
  | "sales_invoice"
  | "purchase_invoice"
  | "customer_payment"
  | "supplier_payment"
  | "cash_receipt"
  | "stock_movement"
  | "stock_transfer"
  | "stock_adjustment"
  | "customer_upsert"
  | "supplier_upsert";

export const OFFLINE_TXN_KINDS: OfflineTxnKind[] = [
  "sales_invoice",
  "purchase_invoice",
  "customer_payment",
  "supplier_payment",
  "cash_receipt",
  "stock_movement",
  "stock_transfer",
  "stock_adjustment",
  "customer_upsert",
  "supplier_upsert",
];

export const OFFLINE_TXN_LABELS: Record<OfflineTxnKind, string> = {
  sales_invoice: "Sales Invoice",
  purchase_invoice: "Purchase Invoice",
  customer_payment: "Customer Payment",
  supplier_payment: "Supplier Payment",
  cash_receipt: "Cash Receipt",
  stock_movement: "Stock Movement",
  stock_transfer: "Stock Transfer",
  stock_adjustment: "Stock Adjustment",
  customer_upsert: "Customer",
  supplier_upsert: "Supplier",
};

export type OfflineTxnStatus =
  | "draft"
  | "pending_sync"
  | "syncing"
  | "synced"
  | "failed"
  | "conflict";

export interface OfflineTxnLine {
  productLocalId?: string;
  productServerId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
  taxRate?: number;
}

export interface OfflineTxnHeader {
  partnerLocalId?: string;
  partnerServerId?: string;
  partnerName?: string;
  reference?: string;
  notes?: string;
  currency?: string;
  paymentStatus?: "unpaid" | "partial" | "paid";
  paidAmount?: number;
}

export interface OfflineTxn {
  /** Client-generated UUID; also functions as duplicate-protection key. */
  txnId: string;
  kind: OfflineTxnKind;
  companyId: string;
  branchId?: string | null;
  userId?: string | null;
  status: OfflineTxnStatus;
  /** Underlying sync lifecycle (mirrors offline storage). */
  syncState: SyncState;
  header: OfflineTxnHeader;
  lines: OfflineTxnLine[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  total: number;
  createdAt: string;
  updatedAt: string;
  syncedAt?: string | null;
  retryCount: number;
  lastError?: string | null;
}

export interface OfflineTxnValidation {
  ok: boolean;
  errors: string[];
}
