# Offline-First Foundation — v1.8.1

Additive infrastructure preparing HesabYaar ERP to operate as an offline-first
enterprise application. No accounting, reporting, database schema, API or
business-logic surface is modified.

## Goals
- Keep the app usable when connectivity is intermittent or unavailable.
- Provide a safe, tenant-isolated local persistence layer for master and
  transaction data.
- Expose a clear, enterprise-grade UX for offline status and cache control.
- Prepare the ground for the synchronization engine shipping in v1.8.2.

## Architecture principles
1. **Local First** — the UI reads from local storage when present.
2. **Sync Later** — mutations are staged locally with a lifecycle state.
3. **Cloud Backup** — server remains the source of truth after sync.
4. **Data Integrity** — every local record carries version + timestamps.
5. **Conflict Safety** — explicit `conflict` / `sync_failed` states.
6. **Enterprise Security** — company + branch + user scoping on every key.

## Deliverables in v1.8.1
- `src/lib/offline/` module: types, storage, connectivity, settings.
- `/administration/offline` route: cache stats, preferences, controls.
- Offline entry added to the Administration Center registry.
- Documentation: this file plus four companions listed below.

## Non-goals for v1.8.1
- No actual background synchronization (ships in v1.8.2).
- No offline-first mutations wired into existing modules (opt-in in future).
- No changes to certified accounting, reporting, or navigation modules.
