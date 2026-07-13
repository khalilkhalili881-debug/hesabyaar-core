# Approval Engine — v1.9.5

Supports:

- **Single-level** — one approver.
- **Two-level / Multi-level (sequential)** — steps advance in order.
- **Parallel** — all steps must approve; order-independent.
- **Conditional** — rules gate specific steps or route to alternative
  definitions (e.g. Purchase Orders ≥ 100,000 AFN escalate to Owner).

## Approver roles

Owner, System Administrator, Finance Manager, Branch Manager, Purchase
Manager, Inventory Manager, Sales Manager, plus **Custom** with a
free-form role tag.

## Actions

Approve · Reject · Return for Correction · Request More Information ·
Delegate · Escalate · Cancel · Complete.

Every action produces an immutable `WorkflowEvent` on the request. Nothing
is edited in place — the audit trail is append-only.

## Notifications

The engine calls `pushNotification(...)` in the Notification Center on
every submit and every action, scoped to approver/requester/admin roles.
