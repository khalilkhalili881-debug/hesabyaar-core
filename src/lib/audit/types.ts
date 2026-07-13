/**
 * Enterprise Audit Trail — Types (v1.9.8)
 * Additive, independent layer. No coupling to certified modules.
 */

export type AuditSeverity = "info" | "notice" | "warning" | "critical";
export type AuditStatus = "success" | "failure" | "pending";

export type AuditModule =
  | "authentication"
  | "users"
  | "security"
  | "accounting"
  | "sales"
  | "purchase"
  | "inventory"
  | "workflow"
  | "system"
  | "reporting"
  | "administration";

export type AuditAction =
  // authentication
  | "login" | "logout" | "login-failed" | "password-reset" | "otp-verified" | "device-registered"
  // users & security
  | "user-created" | "user-updated" | "user-deleted"
  | "role-changed" | "permission-changed" | "security-settings-changed"
  // accounting
  | "journal-created" | "journal-updated" | "journal-posted" | "journal-reversed"
  // sales
  | "customer-created" | "invoice-created" | "payment-recorded" | "credit-note-created"
  // purchase
  | "supplier-created" | "purchase-invoice-created" | "supplier-payment"
  // inventory
  | "product-created" | "stock-movement" | "stock-adjustment" | "warehouse-transfer"
  // workflow
  | "wf-submitted" | "wf-approved" | "wf-rejected" | "wf-returned" | "wf-delegated"
  // system
  | "backup-created" | "backup-restored" | "sync-started" | "sync-completed"
  | "conflict-resolved" | "license-changed" | "settings-changed"
  | "custom";

export interface AuditEvent {
  id: string;
  timestamp: number;
  user: string;
  role?: string;
  companyId: string | null;
  branchId: string | null;
  module: AuditModule;
  action: AuditAction;
  status: AuditStatus;
  severity: AuditSeverity;
  description: string;
  before?: unknown;
  after?: unknown;
  documentId?: string;
  documentType?: string;
  device?: {
    userAgent?: string;
    platform?: string;
    online?: boolean;
    ip?: string;
  };
  /** Append-only integrity chain — previous event id. */
  prevId?: string;
  /** Simple integrity hash (djb2) over id|timestamp|user|action|prevId. */
  hash: string;
}

export interface AuditFilter {
  from?: number;
  to?: number;
  user?: string;
  role?: string;
  companyId?: string | null;
  branchId?: string | null;
  module?: AuditModule | "all";
  action?: AuditAction | "all";
  severity?: AuditSeverity | "all";
  status?: AuditStatus | "all";
  query?: string;
}
