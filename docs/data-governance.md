# Data Governance & Compliance Center

**Release:** v2.0.0 — Enterprise Data Governance & Compliance Center
**Status:** Enterprise Certified · Additive layer

## Purpose
The Data Governance Center gives administrators, compliance officers and auditors a single surface to see what data lives in the ERP, who touched it, how long it is kept, and how it is protected. It is strictly additive — no certified business logic, accounting rules, RLS policy or database schema is modified.

## Architecture
- `src/lib/governance/types.ts` — type contracts (`RetentionPolicy`, `ArchiveEntry`, `GovernanceEvent`, `ExportRequest`, `ImportRun`, `QualityFinding`, `PrivacyRule`, `FinancialProtection`, `ComplianceSnapshot`).
- `src/lib/governance/store.ts` — client-side persistence via `localStorage`, offline-safe, with `useSyncExternalStore` hooks for reactive views.
- `src/lib/governance/index.ts` — public API. Every governance action calls `capture(...)` from the certified Audit Engine so events land in the immutable audit chain.
- `src/routes/_authenticated/administration/governance.tsx` — the Governance Center UI (9 tabs, dashboard, quick actions).

## Integration Points
- **Audit Trail** — every governance action is mirrored to `@/lib/audit` as an `administration` audit event.
- **Notification Center** — critical events (policy change, large export, invariant violation) push a `system` notification via `pushNotification`.
- **Offline Queue** — events created while `navigator.onLine === false` are queued locally and flushed by `flushOfflineQueue()` when the page loads with a live connection.
- **Company / Branch scope** — all events carry `companyId` and `branchId` for isolation.

## Guarantees
- Retention policies for financially protected modules (`transactions`, `documents`, `audit`) cannot enable `autoCleanup`.
- Archives for protected records carry a `protected` flag that blocks automatic purge.
- `FinancialProtection.bypassBlocked` is a store invariant — the getter always returns `true`.

## Roles
Owner, System Administrator, Compliance Officer, Auditor, Administrator and custom roles can be granted access via the existing Roles & Permission Matrix.
