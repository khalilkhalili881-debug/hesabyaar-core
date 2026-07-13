/**
 * Audit capture helpers (v1.9.8). Import from anywhere additive.
 */
import { pushNotification } from "@/lib/notifications";
import { appendEvent, hashEvent, listEvents, queueOffline } from "./store";
import type {
  AuditAction,
  AuditEvent,
  AuditModule,
  AuditSeverity,
  AuditStatus,
} from "./types";

function nid() {
  return `au_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

function device() {
  if (typeof navigator === "undefined") return undefined;
  return {
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    online: typeof navigator.onLine === "boolean" ? navigator.onLine : true,
  };
}

const ALERT_ACTIONS = new Set<AuditAction>([
  "login-failed",
  "role-changed",
  "permission-changed",
  "security-settings-changed",
  "backup-restored",
  "license-changed",
]);

export interface CaptureInput {
  module: AuditModule;
  action: AuditAction;
  description: string;
  user?: string;
  role?: string;
  companyId?: string | null;
  branchId?: string | null;
  status?: AuditStatus;
  severity?: AuditSeverity;
  before?: unknown;
  after?: unknown;
  documentId?: string;
  documentType?: string;
}

export function capture(input: CaptureInput): AuditEvent {
  const prev = listEvents()[0];
  const draft: Omit<AuditEvent, "hash"> = {
    id: nid(),
    timestamp: Date.now(),
    user: input.user ?? "system",
    role: input.role,
    companyId: input.companyId ?? null,
    branchId: input.branchId ?? null,
    module: input.module,
    action: input.action,
    status: input.status ?? "success",
    severity: input.severity ?? defaultSeverity(input.action),
    description: input.description,
    before: input.before,
    after: input.after,
    documentId: input.documentId,
    documentType: input.documentType,
    device: device(),
    prevId: prev?.id,
  };
  const event: AuditEvent = { ...draft, hash: hashEvent(draft) };

  const online = typeof navigator === "undefined" || navigator.onLine !== false;
  if (!online) {
    queueOffline(event);
  } else {
    appendEvent(event);
  }

  maybeNotify(event);
  return event;
}

function defaultSeverity(action: AuditAction): AuditSeverity {
  if (action === "login-failed") return "warning";
  if (action === "permission-changed" || action === "role-changed") return "notice";
  if (action === "security-settings-changed" || action === "license-changed") return "critical";
  return "info";
}

function maybeNotify(e: AuditEvent) {
  if (!ALERT_ACTIONS.has(e.action) && e.severity !== "critical") return;
  try {
    pushNotification({
      title: `Security event: ${e.action.replace(/-/g, " ")}`,
      message: e.description,
      category: "security",
      priority: e.severity === "critical" ? "critical" : "high",
      companyId: e.companyId,
      branchId: e.branchId,
      audienceRoles: ["owner", "sysadmin", "admin"],
      to: "/administration/audit",
      source: `audit:${e.id}`,
    });
  } catch {
    /* notifications optional */
  }
}
