/**
 * Enterprise Workflow & Approval Engine (v1.9.5)
 * Public API. Additive-only.
 */
export * from "./types";
export {
  listDefinitions,
  getDefinition,
  upsertDefinition,
  toggleDefinition,
  removeDefinition,
  useDefinitions,
  resolveWorkflow,
  evaluateRules,
} from "./definitions";
export {
  listRequests,
  getRequest,
  saveRequest,
  removeRequest,
  useRequests,
  useRequest,
  queueOffline,
  readOfflineQueue,
  flushOfflineQueue,
  countByStatus,
} from "./store";
export { submitRequest, performAction } from "./engine";
export type { SubmitInput, ActionInput } from "./engine";
export { seedWorkflowIfNeeded } from "./seed";

import type { ApproverRole, WorkflowPermissions } from "./types";

const RULES: Record<string, ApproverRole[]> = {
  owner: ["owner", "sysadmin", "finance-manager", "branch-manager", "purchase-manager", "inventory-manager", "sales-manager", "custom"],
  admin: ["sysadmin", "finance-manager", "branch-manager", "purchase-manager", "inventory-manager", "sales-manager", "custom"],
  finance_manager: ["finance-manager"],
  manager: ["branch-manager", "purchase-manager", "inventory-manager", "sales-manager"],
  accountant: [],
  auditor: [],
  sales: ["sales-manager"],
  purchase: ["purchase-manager"],
  inventory: ["inventory-manager"],
  cashier: [],
};

export function permissionsFor(role: string | null | undefined): WorkflowPermissions {
  const r = (role ?? "").toLowerCase();
  const isOwner = r === "owner";
  const isAdmin = isOwner || r === "admin" || r === "sysadmin";
  const canApprove = isAdmin || (RULES[r]?.length ?? 0) > 0;
  return {
    view: true,
    submit: true,
    approve: canApprove,
    reject: canApprove,
    delegate: canApprove,
    escalate: canApprove,
    configure: isAdmin,
  };
}

export function approverRolesFor(role: string | null | undefined): ApproverRole[] {
  const r = (role ?? "").toLowerCase();
  return RULES[r] ?? [];
}
