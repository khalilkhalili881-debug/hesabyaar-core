# Sync Engine Architecture — v1.8.3

Additive orchestration layer that moves locally captured business
transactions to the cloud safely. **Certified accounting, posting, and
reporting engines are not touched.** The engine only orchestrates; the
authoritative server workflows remain the same.

## Modules
- `src/lib/offline/sync-engine.ts` — orchestrator (`SyncEngine` class, state,
  progress, listeners, auto/manual/pause/resume/cancel, retry limits).
- `src/lib/offline/sync-log.ts` — local persistent audit log per company.
- `src/routes/_authenticated/administration/sync.tsx` — the Synchronization
  Center dashboard.

## States
`idle → preparing → syncing → completed | failed`, with `paused` and
`cancelled` as first-class states. Reflected in the UI as coloured chips.

## Delta strategy
The engine reads only `pending_sync` and previously `failed` records (below
the retry limit) from the offline queue. `synced`, `draft`, `conflict`, and
`syncing` items are skipped. This is the delta guarantee — nothing already
confirmed is re-sent.

## Dispatcher plug-in model
Every offline transaction kind resolves to a `SyncDispatcher`. The default
dispatcher in v1.8.3 is a **safe no-op** that marks records as `synced`
locally without touching any server-side certified workflow. Individual
modules will register real dispatchers via
`syncDispatchers.register(kind, fn)` in a later release without changing this
orchestrator.

## Duplicate prevention
- Client-generated `txnId` (UUID) is stable across retries.
- The queue skips items already in `synced` / `syncing`.
- Real dispatchers will use `txnId` as the idempotency key when posting to
  the server; the certified server workflow validates it further.

## Concurrency & retries
- Retry limit: `DEFAULT_MAX_RETRIES = 3`.
- Each attempt increments `retryCount` and records `lastError`.
- Manual "Retry failed" resets counters and requeues items.
- Auto-sync runs every 30 seconds while online, respecting Pause and Cancel.

## Observability
- `SyncEngine.subscribe(fn)` streams `SyncProgress` snapshots for the
  dashboard.
- All lifecycle events are persisted to `syncLog` with company + branch +
  user attribution.
