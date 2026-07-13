# File Management Guide (v1.8.6)

Open **Administration → File Storage Settings** (`/administration/files`).

## Attach a file
1. Pick a module (e.g. *Sales Invoice Attachment*).
2. Click **Choose files** — one or many files can be added at once.
3. Files immediately move to **Pending upload**; the Sync Engine will
   drain them when online.

## Monitor
- Top cards show file count, storage used, pending, failed, and conflicts.
- The soft-cap bar warns when local storage approaches the configured
  limit (default 512 MB).

## Maintain
- **Clear temporary files** removes already-uploaded and archived files.
- **Apply retention policy** evicts uploaded files older than the keep
  window and archives files older than the archival threshold.
- **Delete** on a row removes both metadata and blob locally.

## Troubleshooting
- **Sync failed** rows expose the last error message and attempt count.
- **Conflict** rows are handed to the Conflict Resolution Center for
  version comparison and resolution.
- If IndexedDB is unavailable (private browsing), the module transparently
  falls back to in-memory storage — data is lost on refresh.
