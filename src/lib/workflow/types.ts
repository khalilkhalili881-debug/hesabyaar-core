/**
 * Enterprise Workflow & Approval Engine — Types (v1.9.5)
 * Additive, presentation-only. Certified accounting server-side rules,
 * schema, and posting logic are untouched.
 */

export type WorkflowStatus =
  | "draft"
  | "pending"
  | "under-review"
  | "approved"
  | "rejected"
  | "cancelled"
  | "completed";

export type ApprovalActionKind =
  | "submit"
  | "approve"
  | "reject"
  | "return"
  | "request-info"
  | "delegate"
  | "escalate"
  | "cancel"
  | "complete";

export type ApprovalMode =
  | "single"
  | "sequential"
  | "parallel"
  | "conditional";

export type DocumentType =
  | "purchase-order"
  | "purchase-invoice"
  | "sales-discount"
  | "sales-return"
  | "journal-entry"
  | "payment"
  | "receipt"
  | "inventory-adjustment"
  | "inventory-transfer"
  | "expense-claim"
  | "asset-purchase"
  | "price-change"
  | "custom";

export type ApproverRole =
  | "owner"
  | "sysadmin"
  | "finance-manager"
  | "branch-manager"
  | "purchase-manager"
  | "inventory-manager"
  | "sales-manager"
  | "custom";

export interface RuleCondition {
  /** Human-readable rule identifier. */
  id: string;
  field:
    | "amount"
    | "branchId"
    | "companyId"
    | "departmentId"
    | "role"
    | "currency"
    | "supplierId"
    | "customerId"
    | "documentType";
  operator: ">" | ">=" | "<" | "<=" | "==" | "!=" | "in" | "not-in";
  value: string | number | Array<string | number>;
}

export interface ApprovalStep {
  id: string;
  label: string;
  role: ApproverRole;
  /** For custom roles, optional named role tag. */
  roleTag?: string;
  /** SLA in hours before the step is considered overdue. */
  slaHours?: number;
  /** Optional conditions that gate the step (for conditional mode). */
  conditions?: RuleCondition[];
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  documentType: DocumentType;
  mode: ApprovalMode;
  /** Ordered (sequential) or unordered (parallel) list of steps. */
  steps: ApprovalStep[];
  /** Optional rule set to auto-select this workflow. */
  rules?: RuleCondition[];
  enabled: boolean;
  description?: string;
  createdAt: number;
  updatedAt: number;
}

export interface WorkflowEvent {
  id: string;
  at: number;
  actor: string;
  actorRole?: ApproverRole;
  action: ApprovalActionKind;
  fromStatus: WorkflowStatus;
  toStatus: WorkflowStatus;
  stepId?: string;
  comment?: string;
  delegateTo?: string;
}

export interface WorkflowRequest {
  id: string;
  reference: string;
  title: string;
  documentType: DocumentType;
  definitionId: string;
  status: WorkflowStatus;
  currentStepId?: string;
  /** Approvals collected so far (step -> actor). */
  approvals: Array<{ stepId: string; actor: string; at: number; comment?: string }>;
  submittedBy: string;
  submittedAt: number;
  companyId: string | null;
  branchId: string | null;
  amount?: number;
  currency?: string;
  supplierId?: string;
  customerId?: string;
  departmentId?: string;
  metadata?: Record<string, string | number>;
  events: WorkflowEvent[];
  dueAt?: number;
  updatedAt: number;
}

export interface WorkflowPermissions {
  view: boolean;
  submit: boolean;
  approve: boolean;
  reject: boolean;
  delegate: boolean;
  escalate: boolean;
  configure: boolean;
}
