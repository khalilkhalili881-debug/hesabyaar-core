/**
 * Enterprise Data Governance & Compliance Center (v2.0.0)
 * Type contracts for the additive governance layer. All types are
 * presentation / metadata only — no certified business logic is redefined.
 */

export type GovernanceModule =
  | "customers"
  | "suppliers"
  | "products"
  | "transactions"
  | "documents"
  | "attachments"
  | "users"
  | "audit";

export type RetentionUnit = "days" | "months" | "years" | "forever";

export interface RetentionPolicy {
  id: string;
  module: GovernanceModule;
  scope: "global" | "company" | "branch";
  scopeId?: string; // company or branch id
  retention: number; // number in `unit` (ignored when unit === 'forever')
  unit: RetentionUnit;
  archiveAfterDays: number | null; // null = never auto-archive
  autoCleanup: boolean; // never true for financial protected modules
  legalHold: boolean;
  financialProtected: boolean;
  updatedAt: number;
  updatedBy: string;
}

export interface DataCatalogEntry {
  module: GovernanceModule;
  label: string;
  dataType: string;
  recordCount: number;
  storageKb: number;
  lastUpdated: number;
  owner: string; // role or user
  retentionPolicyId?: string;
  financialProtected?: boolean;
}

export interface ArchiveEntry {
  id: string;
  module: GovernanceModule;
  recordId: string;
  recordLabel: string;
  archivedAt: number;
  archivedBy: string;
  reason: string;
  restoredAt?: number;
  restoredBy?: string;
  protected: boolean;
}

export type GovernanceAction =
  | "export"
  | "import"
  | "archive"
  | "restore"
  | "access"
  | "policy-change"
  | "legal-hold"
  | "quality-issue"
  | "privacy-change";

export interface GovernanceEvent {
  id: string;
  at: number;
  actor: string;
  role?: string;
  module: GovernanceModule;
  action: GovernanceAction;
  detail: string;
  ok: boolean;
  severity: "info" | "notice" | "warning" | "critical";
  companyId?: string | null;
  branchId?: string | null;
}

export interface ExportRequest {
  id: string;
  at: number;
  actor: string;
  module: GovernanceModule;
  format: "csv" | "excel" | "pdf";
  reason: string;
  rowCount: number;
  approvalRequired: boolean;
  approved: boolean | null; // null = pending
  approver?: string;
}

export interface ImportRun {
  id: string;
  at: number;
  actor: string;
  module: GovernanceModule;
  filename: string;
  totalRows: number;
  validRows: number;
  duplicateRows: number;
  invalidRows: number;
  status: "preview" | "committed" | "rejected";
  notes?: string;
}

export interface QualityFinding {
  id: string;
  module: GovernanceModule;
  kind: "missing" | "duplicate" | "invalid" | "incomplete";
  field: string;
  count: number;
  severity: "info" | "notice" | "warning" | "critical";
  detectedAt: number;
}

export interface PrivacyRule {
  id: string;
  field: string;
  module: GovernanceModule;
  masking: "none" | "partial" | "full";
  visibleToRoles: string[];
  updatedAt: number;
}

export interface FinancialProtection {
  periodLock: boolean;
  postedTransactionLock: boolean;
  recordLock: boolean;
  approvalRequiredForChanges: boolean;
  bypassBlocked: boolean; // must remain true
}

export interface ComplianceSnapshot {
  healthScore: number; // 0..100
  policiesConfigured: number;
  policiesViolated: number;
  archivesTotal: number;
  exportsLast30d: number;
  accessEventsLast30d: number;
  qualityIssues: number;
  legalHolds: number;
  generatedAt: number;
}
