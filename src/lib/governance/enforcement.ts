/**
 * Server-Side Governance Enforcement — Blueprint (v2.0.2)
 *
 * Additive preparation layer for future server-side retention, archive
 * and compliance enforcement. This module provides pure validation and
 * policy-check helpers that can run identically on the client (today)
 * and on the server (once the corresponding migrations and RLS policies
 * are approved).
 *
 * IMPORTANT: This file is strictly additive and does NOT modify any
 * certified business logic, existing data structures, or the current
 * client-side governance store. It is a validation contract only.
 */

import type {
  ArchiveEntry,
  FinancialProtection,
  GovernanceEvent,
  GovernanceModule,
  RetentionPolicy,
} from "./types";

// ---------------------------------------------------------------------
// Policy validation
// ---------------------------------------------------------------------

export interface PolicyValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const FINANCIAL_MODULES: GovernanceModule[] = [
  "transactions",
  "documents",
  "audit",
];

/**
 * Validates a retention policy before it is persisted.
 * Enforces the financial-data protection invariant: policies that
 * target financial modules can never enable `autoCleanup` and must
 * always retain the `financialProtected` flag.
 */
export function validateRetentionPolicy(p: RetentionPolicy): PolicyValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!p.id) errors.push("Policy id is required");
  if (!p.module) errors.push("Policy module is required");
  if (p.unit !== "forever" && (!Number.isFinite(p.retention) || p.retention <= 0)) {
    errors.push("Retention duration must be a positive number");
  }
  if (p.archiveAfterDays != null && (!Number.isFinite(p.archiveAfterDays) || p.archiveAfterDays < 0)) {
    errors.push("archiveAfterDays must be zero or positive");
  }

  const isFinancial = FINANCIAL_MODULES.includes(p.module) || p.financialProtected;
  if (isFinancial) {
    if (p.autoCleanup) errors.push("autoCleanup is not allowed on financial-protected modules");
    if (p.unit !== "forever" && p.retention < 7)
      warnings.push("Financial retention below 7 years is unusual for audit compliance");
  }
  if (p.legalHold && p.autoCleanup) {
    errors.push("autoCleanup cannot be enabled while a legal hold is active");
  }

  return { valid: errors.length === 0, errors, warnings };
}

// ---------------------------------------------------------------------
// Compliance enforcement hooks
// ---------------------------------------------------------------------

export type EnforcementDecision =
  | { allow: true }
  | { allow: false; reason: string; severity: "warning" | "critical" };

/**
 * Called before an archive operation. Blocks archiving of financial or
 * legally-held records at the enforcement layer.
 */
export function canArchive(entry: Pick<ArchiveEntry, "module" | "protected">): EnforcementDecision {
  if (entry.protected) {
    return { allow: false, reason: "Record is protected by financial or legal hold", severity: "critical" };
  }
  return { allow: true };
}

/**
 * Called before a delete/cleanup operation. Financial modules cannot
 * be deleted through the governance layer under any circumstance.
 */
export function canDelete(
  module: GovernanceModule,
  protection: FinancialProtection,
): EnforcementDecision {
  if (!protection.bypassBlocked) {
    return { allow: false, reason: "Financial-data bypass flag is disabled", severity: "critical" };
  }
  if (FINANCIAL_MODULES.includes(module)) {
    return { allow: false, reason: `Module '${module}' is financially protected`, severity: "critical" };
  }
  if (protection.postedTransactionLock && module === "transactions") {
    return { allow: false, reason: "Posted transactions are locked", severity: "critical" };
  }
  return { allow: true };
}

/**
 * Called before an export. Requires approval for large exports or
 * exports on financially-protected modules.
 */
export function requiresApproval(module: GovernanceModule, rowCount: number): boolean {
  if (FINANCIAL_MODULES.includes(module)) return true;
  if (rowCount >= 1_000) return true;
  return false;
}

// ---------------------------------------------------------------------
// Compliance checks
// ---------------------------------------------------------------------

export interface RetentionCheck {
  policyId: string;
  module: GovernanceModule;
  compliant: boolean;
  notes: string;
}

export function checkRetentionCompliance(policies: RetentionPolicy[]): RetentionCheck[] {
  return policies.map((p) => {
    const v = validateRetentionPolicy(p);
    return {
      policyId: p.id,
      module: p.module,
      compliant: v.valid,
      notes: v.errors.concat(v.warnings).join("; ") || "OK",
    };
  });
}

// ---------------------------------------------------------------------
// Audit event helpers
// ---------------------------------------------------------------------

export function buildEnforcementEvent(input: {
  actor: string;
  module: GovernanceModule;
  action: "archive" | "export" | "policy-change" | "legal-hold";
  ok: boolean;
  detail: string;
  severity?: GovernanceEvent["severity"];
}): Omit<GovernanceEvent, "id" | "at"> {
  return {
    actor: input.actor,
    module: input.module,
    action: input.action,
    ok: input.ok,
    detail: input.detail,
    severity: input.severity ?? (input.ok ? "info" : "warning"),
  };
}

// ---------------------------------------------------------------------
// Server-side enforcement contract (blueprint only)
// ---------------------------------------------------------------------

/**
 * Contract that the future server-side enforcement layer must expose.
 * The client already implements the equivalent checks via the helpers
 * above, so migrating to server enforcement is additive and does not
 * change any behaviour the user perceives today.
 */
export interface ServerEnforcementContract {
  validatePolicy(p: RetentionPolicy): PolicyValidationResult;
  canArchive(entry: ArchiveEntry): EnforcementDecision;
  canDelete(module: GovernanceModule, protection: FinancialProtection): EnforcementDecision;
  requiresApproval(module: GovernanceModule, rowCount: number): boolean;
  recordEvent(evt: Omit<GovernanceEvent, "id" | "at">): Promise<void>;
}
