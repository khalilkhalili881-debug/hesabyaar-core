/**
 * Offline File Storage — Type Definitions (v1.8.6)
 * Additive-only. Independent of certified accounting/business modules.
 */

export type OfflineFileState =
  | "local_created"
  | "pending_upload"
  | "uploading"
  | "uploaded"
  | "sync_failed"
  | "conflict"
  | "archived"
  | "deleted";

export type OfflineFileModule =
  | "product_image"
  | "customer_document"
  | "supplier_document"
  | "sales_invoice_attachment"
  | "purchase_invoice_attachment"
  | "payment_receipt"
  | "expense_document"
  | "inventory_document"
  | "company_document";

export interface OfflineFileMeta {
  /** Local numeric id (assigned on insert). */
  id?: number;
  /** Stable UUID used to correlate the local file with the server record. */
  uuid: string;
  fileName: string;
  fileType: string;
  size: number;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  relatedModule: OfflineFileModule;
  relatedRecordId: string | null;
  companyId: string;
  branchId: string | null;
  state: OfflineFileState;
  version: number;
  /** Number of failed sync attempts. */
  attempts: number;
  /** Last error message (upload / conflict). */
  lastError?: string | null;
  /** Server-issued reference once uploaded (e.g. storage path). */
  serverRef?: string | null;
  /** Optional integrity hash (client-computed). */
  checksum?: string | null;
  /** Free-form notes / tags. */
  notes?: string | null;
}

export interface OfflineFileBlobRef {
  uuid: string;
  blob: Blob;
}

export interface OfflineFileStorageStats {
  fileCount: number;
  totalBytes: number;
  pendingUploads: number;
  failedUploads: number;
  conflicts: number;
  byModule: Record<string, { count: number; bytes: number }>;
}

export interface OfflineFileRetentionPolicy {
  /** Keep uploaded originals locally for N days after successful sync (0 = evict immediately). */
  keepUploadedDays: number;
  /** Automatically archive files older than N days. */
  archiveOlderThanDays: number;
  /** Soft cap on total local file storage (bytes). 0 disables. */
  softCapBytes: number;
}

export const DEFAULT_FILE_RETENTION: OfflineFileRetentionPolicy = {
  keepUploadedDays: 30,
  archiveOlderThanDays: 180,
  softCapBytes: 512 * 1024 * 1024, // 512 MB
};

export const SUPPORTED_MODULE_LABELS: Record<OfflineFileModule, string> = {
  product_image: "Product Image",
  customer_document: "Customer Document",
  supplier_document: "Supplier Document",
  sales_invoice_attachment: "Sales Invoice Attachment",
  purchase_invoice_attachment: "Purchase Invoice Attachment",
  payment_receipt: "Payment Receipt",
  expense_document: "Expense Document",
  inventory_document: "Inventory Document",
  company_document: "Company Document",
};
