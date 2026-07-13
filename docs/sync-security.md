# Sync Security — v1.8.3

## Tenant isolation
- Every sync run is scoped to a single `companyId` (from `useActiveCompany`).
- The engine only reads local records with a matching `companyId`.
- The sync log is written per company and never leaks across tenants.

## Branch and user attribution
- Each queue item stores `branchId` and `userId`. The engine copies both
  into every sync log entry.
- Dispatchers registered by future modules will receive the full `OfflineTxn`
  and are expected to respect the same scoping when calling the server.

## RLS compatibility
- Real dispatchers (future) MUST call the certified server functions or
  Data API paths that already enforce RLS. The orchestrator itself performs
  no privileged operations.
- The default no-op dispatcher never contacts the server, so RLS is not
  bypassed by design.

## Permissions
- Access to the Synchronization Center follows the Administration Center
  RBAC (owner / admin).
- Non-privileged users cannot trigger sync from other companies because the
  UI is bound to their active company.

## Auditability
- Every attempt is recorded to the local `sync_log` with:
  who (`userId`), when (`createdAt`), what (`txnKind`, `txnId`), outcome
  (`success | failure | conflict | cancelled | info`), and message.
- Log entries are read-only from the UI; a **Clear history** action deletes
  local log entries only.

## Data safety guarantees
- Duplicate protection via client `txnId` UUIDs and idempotent server
  contracts (to be enforced by future dispatchers).
- The engine never issues raw destructive server operations — it hands the
  transaction to a dispatcher that is expected to use existing certified
  workflows.
