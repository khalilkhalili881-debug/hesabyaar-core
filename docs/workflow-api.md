# Workflow API — v1.9.5

All functions are client-side, additive, and safe to import from any
component or route.

```ts
import {
  submitRequest, performAction,
  useRequests, useRequest, listRequests, getRequest,
  useDefinitions, listDefinitions, getDefinition,
  upsertDefinition, toggleDefinition, removeDefinition,
  resolveWorkflow, evaluateRules,
  permissionsFor, approverRolesFor,
  seedWorkflowIfNeeded, countByStatus,
  queueOffline, flushOfflineQueue,
} from "@/lib/workflow";
```

## Submitting

```ts
const req = submitRequest({
  title: "Server hardware refresh",
  documentType: "purchase-order",
  submittedBy: currentUserId,
  companyId, branchId,
  amount: 320_000,
  currency: "AFN",
});
```

## Acting

```ts
performAction({
  requestId: req.id,
  actor: currentUserId,
  action: "approve",
  comment: "Verified against budget.",
});
```

## Notifications integration

The engine calls `pushNotification` (Notification Center) with
`category: "approval"` and deep links `/approvals/:id`.

## Storage keys

- `hy.workflow.defs.v1` — definitions.
- `hy.workflow.requests.v1` — requests.
- `hy.workflow.offline.v1` — queued offline actions.
- `hy.workflow.seeded.v1` — first-run marker.

## Guarantees

- No mutation of certified accounting server logic or database schema.
- Every action appends an immutable `WorkflowEvent` — no in-place edits.
- Company / branch scoping is enforced in the inbox view layer.
