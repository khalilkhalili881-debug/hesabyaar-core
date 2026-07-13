# Audit Architecture — v1.9.8

Independent, additive tracking layer. Zero coupling to certified
accounting, posting, or reporting logic.

## Modules

| File | Purpose |
| ---- | ------- |
| `src/lib/audit/types.ts` | `AuditEvent`, `AuditFilter`, modules, actions, severities. |
| `src/lib/audit/store.ts` | localStorage ring buffer (cap 2000), integrity chain, offline queue, access log. |
| `src/lib/audit/capture.ts` | `capture({...})` — the single public API to write events. |
| `src/lib/audit/seed.ts` | First-run demo events. |
| `src/lib/audit/index.ts` | Barrel export + CSV serializer. |

## Integrity chain

Each event carries `prevId` and a djb2 `hash` over `id|timestamp|user|action|prevId`.
`verifyChain(events)` walks the log oldest-first and reports the first
broken record. Any tampering breaks the chain and is surfaced on the
Audit Center header.

## Offline

`capture()` inspects `navigator.onLine`. When offline the event goes into
`hy.audit.offline.v1`; on the `online` event the queue is flushed into the
main log in order.

## Notification wiring

`security`, `role-changed`, `permission-changed`, `security-settings-changed`,
`backup-restored`, `license-changed`, and any `critical` severity capture
also pushes a Notification Center entry in category `security`.
