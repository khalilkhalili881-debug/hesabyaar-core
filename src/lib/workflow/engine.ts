/**
 * Workflow Engine — action dispatch (v1.9.5)
 * Additive orchestration on top of the client-side request store.
 */
import { pushNotification } from "@/lib/notifications";
import { getDefinition, resolveWorkflow } from "./definitions";
import { getRequest, saveRequest, queueOffline } from "./store";
import type {
  ApprovalActionKind,
  DocumentType,
  WorkflowEvent,
  WorkflowRequest,
  WorkflowStatus,
} from "./types";

function nid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

export interface SubmitInput {
  title: string;
  reference?: string;
  documentType: DocumentType;
  submittedBy: string;
  companyId: string | null;
  branchId: string | null;
  amount?: number;
  currency?: string;
  supplierId?: string;
  customerId?: string;
  departmentId?: string;
  metadata?: Record<string, string | number>;
}

export function submitRequest(input: SubmitInput): WorkflowRequest {
  const def = resolveWorkflow(input.documentType, {
    amount: input.amount,
    companyId: input.companyId ?? undefined,
    branchId: input.branchId ?? undefined,
    currency: input.currency,
    supplierId: input.supplierId,
    customerId: input.customerId,
    departmentId: input.departmentId,
    documentType: input.documentType,
  });

  const now = Date.now();
  const req: WorkflowRequest = {
    id: nid("wr"),
    reference: input.reference ?? `REF-${now.toString(36).toUpperCase()}`,
    title: input.title,
    documentType: input.documentType,
    definitionId: def?.id ?? "adhoc",
    status: def ? "pending" : "draft",
    currentStepId: def?.steps[0]?.id,
    approvals: [],
    submittedBy: input.submittedBy,
    submittedAt: now,
    companyId: input.companyId,
    branchId: input.branchId,
    amount: input.amount,
    currency: input.currency,
    supplierId: input.supplierId,
    customerId: input.customerId,
    departmentId: input.departmentId,
    metadata: input.metadata,
    events: [
      {
        id: nid("ev"),
        at: now,
        actor: input.submittedBy,
        action: "submit",
        fromStatus: "draft",
        toStatus: def ? "pending" : "draft",
        comment: def ? `Routed via ${def.name}` : "No matching workflow — saved as draft",
      },
    ],
    updatedAt: now,
    dueAt:
      def?.steps[0]?.slaHours != null
        ? now + def.steps[0]!.slaHours * 3_600_000
        : undefined,
  };

  saveRequest(req);
  notifyApprovers(req, "New approval request");
  return req;
}

function appendEvent(req: WorkflowRequest, ev: Omit<WorkflowEvent, "id" | "at">) {
  const event: WorkflowEvent = { id: nid("ev"), at: Date.now(), ...ev };
  req.events.push(event);
}

function nextStatus(
  req: WorkflowRequest,
  action: ApprovalActionKind,
): { status: WorkflowStatus; nextStepId?: string } {
  const def = getDefinition(req.definitionId);
  if (!def) return { status: req.status };
  const steps = def.steps;
  const idx = steps.findIndex((s) => s.id === req.currentStepId);

  switch (action) {
    case "approve": {
      if (def.mode === "parallel") {
        const approvedSteps = new Set(req.approvals.map((a) => a.stepId));
        const allDone = steps.every((s) => approvedSteps.has(s.id));
        return allDone
          ? { status: "approved" }
          : { status: "under-review", nextStepId: req.currentStepId };
      }
      const nextIdx = idx + 1;
      if (nextIdx >= steps.length) return { status: "approved" };
      return { status: "under-review", nextStepId: steps[nextIdx].id };
    }
    case "reject":
      return { status: "rejected" };
    case "return":
      return { status: "draft" };
    case "request-info":
      return { status: "under-review", nextStepId: req.currentStepId };
    case "cancel":
      return { status: "cancelled" };
    case "escalate":
      return { status: "under-review", nextStepId: req.currentStepId };
    case "delegate":
      return { status: req.status, nextStepId: req.currentStepId };
    case "complete":
      return { status: "completed" };
    default:
      return { status: req.status };
  }
}

export interface ActionInput {
  requestId: string;
  actor: string;
  action: ApprovalActionKind;
  comment?: string;
  delegateTo?: string;
}

export function performAction(input: ActionInput): WorkflowRequest | undefined {
  const current = getRequest(input.requestId);
  if (!current) return undefined;

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    queueOffline({ requestId: input.requestId, payload: input });
  }

  const req: WorkflowRequest = { ...current, approvals: [...current.approvals], events: [...current.events] };
  const from = req.status;

  if (input.action === "approve" && req.currentStepId) {
    req.approvals.push({
      stepId: req.currentStepId,
      actor: input.actor,
      at: Date.now(),
      comment: input.comment,
    });
  }

  const { status, nextStepId } = nextStatus(req, input.action);
  req.status = status;
  req.currentStepId = nextStepId;

  appendEvent(req, {
    actor: input.actor,
    action: input.action,
    fromStatus: from,
    toStatus: status,
    stepId: current.currentStepId,
    comment: input.comment,
    delegateTo: input.delegateTo,
  });

  const def = getDefinition(req.definitionId);
  if (nextStepId && def) {
    const step = def.steps.find((s) => s.id === nextStepId);
    if (step?.slaHours) req.dueAt = Date.now() + step.slaHours * 3_600_000;
  } else {
    req.dueAt = undefined;
  }

  saveRequest(req);
  notifyStakeholders(req, input);
  return req;
}

function notifyApprovers(req: WorkflowRequest, headline: string) {
  try {
    pushNotification({
      title: `${headline}: ${req.title}`,
      message: `${req.reference} awaits approval`,
      category: "approval",
      priority: "high",
      companyId: req.companyId,
      branchId: req.branchId,
      audienceRoles: ["manager", "admin", "owner"],
      to: `/approvals/${req.id}`,
      source: `workflow:${req.definitionId}`,
      actions: [{ id: "open", label: "Open", intent: "open", to: `/approvals/${req.id}` }],
    });
  } catch {
    /* notifications optional */
  }
}

function notifyStakeholders(req: WorkflowRequest, input: ActionInput) {
  try {
    const label: Record<ApprovalActionKind, string> = {
      submit: "submitted",
      approve: "approved",
      reject: "rejected",
      return: "returned",
      "request-info": "requested info",
      delegate: "delegated",
      escalate: "escalated",
      cancel: "cancelled",
      complete: "completed",
    };
    pushNotification({
      title: `${req.title} ${label[input.action]}`,
      message: `${req.reference} — status: ${req.status}`,
      category: "approval",
      priority: req.status === "rejected" ? "high" : "medium",
      companyId: req.companyId,
      branchId: req.branchId,
      audienceRoles: ["owner", "admin", "manager"],
      to: `/approvals/${req.id}`,
      source: `workflow:${req.definitionId}`,
    });
  } catch {
    /* notifications optional */
  }
}
