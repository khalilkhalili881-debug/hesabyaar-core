# Advanced Permission Matrix (Reference)

Every module in HesabYaar exposes the following permission axes. The
Administration Center presents this matrix; enforcement remains inside the
certified RBAC helpers (`has_role`, RLS policies).

## Actions

View · Create · Edit · Delete · Approve · Reject · Post · Reverse ·
Import · Export · Print · Share · Archive · Restore ·
Manage Settings · Dashboard Access · Analytics Access · Report Access

## Permission States

- `Allow` — explicitly granted.
- `Deny`  — explicitly revoked (overrides Allow).
- `Inherited` — from a role template or parent role.
- `Custom` — role-specific override.

## Field-Level Security (examples)

Cost Price · Profit Margin · Salary · Owner Capital · Bank Account ·
Tax Number · Internal Notes

## Row-Level Access

Company · Branch · Warehouse · Cost Center · Department (future).

## Approval Matrix

Single, Multi-Level, Amount-Based, Branch-Based, Role-Based,
Department-Based (future).

## Delegation

Temporary authority delegation with start/end dates, automatic expiration
and audit trail.

## Governance

No permission mutation UI is enabled in v1.7.2 — all edit flows are
labelled `Coming soon` so administrators can review the intended surface
before enforcement is generalized.
