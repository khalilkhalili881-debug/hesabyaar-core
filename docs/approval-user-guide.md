# Approval User Guide — v1.9.5

## Approval Inbox — `/approvals`

Tabs: **Pending**, **Approved**, **Rejected**, **My Requests**, **History**.

- Header stats: Pending, Overdue, Approved, Rejected.
- Search by title / reference / requester.
- Filter by document type.
- "New request" quick-submit for ad-hoc approvals.

## Request detail — `/approvals/:id`

Shows request metadata, workflow definition, step tracker, and full audit
trail. Approvers with permission see the **Take action** card:

Approve · Reject · Return · Request info · Escalate · Cancel · Delegate.

## Workflow Admin — `/administration/workflow`

Three tabs:

1. **Workflows** — enable/disable definitions.
2. **Dashboard** — status distribution and requests-per-document-type.
3. **Audit** — last 100 workflow events across all requests.

## Offline

When the browser is offline, actions queue to
`hy.workflow.offline.v1` and flush automatically on the `online` event.

## Permissions

Derived from `useActiveCompany().role`:

| Role | View | Submit | Approve | Configure |
| ---- | ---- | ------ | ------- | --------- |
| owner / admin | ✔ | ✔ | ✔ | ✔ |
| finance_manager / manager | ✔ | ✔ | ✔ | — |
| accountant / auditor | ✔ | ✔ | — | — |
