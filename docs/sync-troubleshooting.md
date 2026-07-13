# Sync Troubleshooting — v1.8.3

## "Nothing is syncing"
- Check the header badge in Synchronization Center — if it says **Offline**,
  the browser has lost connectivity.
- Automatic sync is disabled → toggle **Automatic (every 30s)** on, or press
  **Sync now**.
- The engine is paused → press **Resume**.
- The queue has no eligible items (all are `draft` or `synced`).

## "The same item keeps failing"
1. Open the row in the Offline Queue and inspect the **error** column.
2. If the item exceeded 3 retries it will be skipped by auto-sync. Press
   **Retry failed** in the Synchronization Center to reset counters.
3. If the failure persists, delete the record from the Offline Queue and
   recreate it — the underlying data may be invalid.

## "I see conflicts"
- Conflicts appear when a real dispatcher detects that the server version
  diverged from the local copy. The queue row is marked `conflict` and the
  Attention counter increases.
- Review the log message in Sync History to decide whether to delete the
  local copy or amend it and requeue.

## "Auto-sync fires but nothing changes"
- v1.8.3 ships the default no-op dispatcher (see architecture doc). All
  items are marked `synced` locally with a stub message until per-module
  dispatchers are registered in a later release.

## "How do I stop everything cleanly?"
- Press **Pause** to hold between items.
- Press **Cancel** to stop after the current item.
- Toggle **Automatic** off to prevent the timer from firing again.

## "Where is the sync history stored?"
- Locally, per company, in the browser's IndexedDB (`hesabyaar_offline` DB,
  entity `sync_log`). Use **Clear history** to wipe it.
