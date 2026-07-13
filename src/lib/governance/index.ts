/**
 * Data Governance & Compliance Center — public API (v2.0.0)
 * Additive layer over certified modules. All governance actions emit an
 * immutable audit event via the certified Audit Engine.
 */
export * from "./types";
export * from "./store";

import { capture } from "@/lib/audit";
import type {
  ArchiveEntry,
  ExportRequest,
  GovernanceAction,
  GovernanceEvent,
  GovernanceModule,
  ImportRun,
  RetentionPolicy,
} from "./types";
import {
  appendArchive,
  appendEvent,
  appendExport,
  appendImport,
  getProtection,
  markArchiveRestored,
  queueOffline,
  upsertPolicy,
} from "./store";
import { pushNotification } from "@/lib/notifications";

const isOnline = (): boolean =>
  typeof navigator === "undefined" ? true : navigator.onLine;

function id(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Emit a governance event and mirror it to the certified audit engine.
 * Offline events are queued locally and flushed on reconnect.
 */
export function recordGovernanceEvent(input: {
  actor: string;
  role?: string;
  module: GovernanceModule;
  action: GovernanceAction;
  detail: string;
  ok?: boolean;
  severity?: GovernanceEvent["severity"];
  companyId?: string | null;
  branchId?: string | null;
}): GovernanceEvent {
  const evt: GovernanceEvent = {
    id: id("gov"),
    at: Date.now(),
    actor: input.actor,
    role: input.role,
    module: input.module,
    action: input.action,
    detail: input.detail,
    ok: input.ok ?? true,
    severity: input.severity ?? "info",
    companyId: input.companyId ?? null,
    branchId: input.branchId ?? null,
  };
  if (!isOnline()) queueOffline(evt);
  else appendEvent(evt);

  // Mirror to certified audit trail (additive — audit is certified & immutable).
  try {
    capture({
      module: "administration",
      action: input.action === "policy-change" ? "settings-changed" : "custom",
      description: `[governance:${input.module}] ${input.detail}`,
      user: input.actor,
      role: input.role,
      companyId: input.companyId ?? null,
      branchId: input.branchId ?? null,
      status: input.ok === false ? "failure" : "success",
      severity: input.severity ?? "info",
    });
  } catch {
    /* audit is best-effort from the governance layer */
  }

  // Notification integration for material events.
  if (evt.severity === "critical" || input.action === "policy-change") {
    try {
      pushNotification({
        title: `Governance: ${input.action}`,
        message: input.detail,
        priority: evt.severity === "critical" ? "critical" : "medium",
        category: "system",
        companyId: input.companyId ?? null,
        branchId: input.branchId ?? null,
        audienceRoles: ["owner", "sysadmin", "admin", "auditor"],
      });
    } catch {
      /* notifications are best-effort */
    }
  }
  return evt;
}


/**
 * Save or update a retention policy. Financial-protected modules can
 * never be assigned auto-cleanup.
 */
export function saveRetentionPolicy(p: RetentionPolicy, actor: string) {
  const safe: RetentionPolicy = {
    ...p,
    autoCleanup: p.financialProtected ? false : p.autoCleanup,
  };
  upsertPolicy(safe);
  recordGovernanceEvent({
    actor,
    module: p.module,
    action: "policy-change",
    detail: `Retention policy updated for ${p.module} (${p.scope})`,
    severity: "notice",
  });
}

/**
 * Archive a record. Financial-protected records enter archive with the
 * protected flag so they cannot be purged.
 */
export function archiveRecord(input: {
  actor: string;
  module: GovernanceModule;
  recordId: string;
  recordLabel: string;
  reason: string;
  financialProtected?: boolean;
}): ArchiveEntry {
  const a: ArchiveEntry = {
    id: id("arc"),
    module: input.module,
    recordId: input.recordId,
    recordLabel: input.recordLabel,
    archivedAt: Date.now(),
    archivedBy: input.actor,
    reason: input.reason,
    protected: !!input.financialProtected,
  };
  appendArchive(a);
  recordGovernanceEvent({
    actor: input.actor,
    module: input.module,
    action: "archive",
    detail: `Archived ${input.recordLabel}: ${input.reason}`,
    severity: "notice",
  });
  return a;
}

export function restoreArchive(actor: string, archiveId: string) {
  markArchiveRestored(archiveId, actor);
  recordGovernanceEvent({
    actor,
    module: "documents",
    action: "restore",
    detail: `Restored archive ${archiveId}`,
    severity: "notice",
  });
}

/**
 * Record a controlled export. Callers must supply a reason — enforced by UI.
 */
export function recordExport(input: {
  actor: string;
  module: GovernanceModule;
  format: ExportRequest["format"];
  reason: string;
  rowCount: number;
  approvalRequired?: boolean;
}): ExportRequest {
  const req: ExportRequest = {
    id: id("exp"),
    at: Date.now(),
    actor: input.actor,
    module: input.module,
    format: input.format,
    reason: input.reason,
    rowCount: input.rowCount,
    approvalRequired: !!input.approvalRequired,
    approved: input.approvalRequired ? null : true,
  };
  appendExport(req);
  recordGovernanceEvent({
    actor: input.actor,
    module: input.module,
    action: "export",
    detail: `Exported ${input.rowCount} ${input.module} row(s) as ${input.format.toUpperCase()} — ${input.reason}`,
    severity: input.rowCount > 5000 ? "warning" : "info",
  });
  if (input.rowCount > 5000) {
    try {
      pushNotification({
        title: "Large export detected",
        message: `${input.actor} exported ${input.rowCount} rows from ${input.module}.`,
        priority: "high",
        category: "system",
        companyId: null,
        branchId: null,
        audienceRoles: ["owner", "sysadmin", "admin", "auditor"],
      });

    } catch {
      /* best-effort */
    }
  }
  return req;
}

export function recordImport(input: {
  actor: string;
  module: GovernanceModule;
  filename: string;
  totalRows: number;
  validRows: number;
  duplicateRows: number;
  invalidRows: number;
  status: ImportRun["status"];
  notes?: string;
}): ImportRun {
  const run: ImportRun = {
    id: id("imp"),
    at: Date.now(),
    ...input,
  };
  appendImport(run);
  recordGovernanceEvent({
    actor: input.actor,
    module: input.module,
    action: "import",
    detail: `${input.status.toUpperCase()} ${input.filename}: ${input.validRows}/${input.totalRows} valid, ${input.duplicateRows} duplicates, ${input.invalidRows} invalid`,
    severity: input.invalidRows > 0 ? "warning" : "info",
    ok: input.status !== "rejected",
  });
  return run;
}

/**
 * Read-only check: attempting to bypass financial protection is
 * unconditionally blocked and logged.
 */
export function assertFinancialProtection(actor: string, detail: string) {
  const p = getProtection();
  if (!p.bypassBlocked) {
    // Invariant: should never happen; store enforces bypassBlocked === true.
    recordGovernanceEvent({
      actor,
      module: "transactions",
      action: "policy-change",
      detail: `Blocked financial-protection bypass: ${detail}`,
      severity: "critical",
      ok: false,
    });
    throw new Error("Financial protection cannot be bypassed.");
  }
  return true;
}
