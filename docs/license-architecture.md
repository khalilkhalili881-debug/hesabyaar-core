# License Architecture — HesabYaar ERP v1.8.8

Additive, offline-first license framework. No certified business logic
(accounting, reporting, journals, posting) depends on this module — it is a
presentation and governance layer.

## Layers

1. **Types** (`src/lib/license/types.ts`) — `LicenseRecord`, `LicensePlan`,
   `LicenseStatus`, `Installation`, `LicenseAuditEvent`.
2. **Engine** (`src/lib/license/engine.ts`) — CRUD, integrity signing,
   validation, installation registry, audit log.
3. **UI** (`src/routes/_authenticated/administration/license.tsx`) — Owner /
   System Administrator dashboard.

## Plans

| Plan          | Default grace | Intended for                         |
|---------------|--------------:|--------------------------------------|
| cloud         |  7 days       | Hosted SaaS customers                |
| offline       | 30 days       | Field / low-connectivity deployments |
| enterprise    | unlimited     | Enterprise contracts                 |
| self-hosted   | unlimited     | On-premises installations            |
| trial         | 15 days       | Evaluation                           |

## Integrity

Licenses carry an opaque FNV-1a signature computed over every field except
`signature` itself. Any local tamper flips the signature and validation
records a `tamper_detected` audit event.

## Storage

Persisted to `window.localStorage` (`hy.license.*`) with an in-memory
fallback for SSR / restricted environments.
