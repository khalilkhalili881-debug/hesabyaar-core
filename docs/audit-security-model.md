# Audit Security Model — v1.9.8

## Immutability

- The store exposes only `appendEvent` — no update or edit primitive.
- Every event carries a `hash` and `prevId`. The Audit Center runs
  `verifyChain` on load; any silent modification breaks the chain and
  surfaces as **broken @ <id>** in red.
- `clearLog` is admin-only, requires a confirm dialog, and records its
  own `security-settings-changed`-style entry in the Access log first.

## Access log

Every `view`, `search`, `export`, and `clear` action in the Audit Center
is recorded to `hy.audit.access.v1` (last 200) — auditors can review
who inspected the audit log.

## Alerts

`capture()` emits a Notification Center entry (`category: "security"`,
priority high/critical) for suspicious or privileged events: failed
logins, role/permission changes, security settings changes, backup
restores, license changes, and any critical severity capture.

## Isolation

Events are scoped by `companyId` and `branchId`. The Audit Center list
filters through `useActiveCompany()`.

## Offline

Events captured offline are hashed and queued locally, then flushed to
the main chain in order on reconnect — the chain stays valid.
