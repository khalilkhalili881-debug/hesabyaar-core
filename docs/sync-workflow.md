# Sync Workflow — v1.8.3

## User journey
1. Administration → **Synchronization Center**.
2. See pending, synced, failed and conflict counts at a glance.
3. Turn on **Automatic** to sync every 30 seconds while online, or press
   **Sync now** for a manual run.
4. **Pause** temporarily stops between items without cancelling the run;
   **Resume** picks up. **Cancel** stops after the current item.
5. **Retry failed** requeues everything currently in `failed` (counter reset).
6. The **Sync History** table lists the latest 100 events.

## Automatic behaviour
- Auto-sync only runs while `navigator.onLine === true`.
- Auto-sync respects Pause: if the engine is paused, the timer skips.
- Auto-sync does not overlap: if a run is already in progress, the timer
  waits until the run finishes.

## Manual retry
Items in `failed` are excluded from the next run once `retryCount ≥ 3`. Use
**Retry failed** in the Center to clear counters and requeue them as
`pending_sync`.

## Success / failure semantics
- `success` — dispatcher returned `synced`; record marked `synced`.
- `conflict` — dispatcher returned `conflict`; record marked `conflict` and
  surfaced in the Attention counter for admin review.
- `failure` — dispatcher returned `failed` or threw; record marked `failed`,
  counter increments, error message stored.

## Preview note
The v1.8.3 engine ships the safe no-op dispatcher. That means "sync" will
mark records `synced` locally with the message "Recorded by default no-op
dispatcher (v1.8.3 stub)". Real dispatchers per module (sales, purchase,
payments, inventory) will plug in without changes to the orchestrator.
