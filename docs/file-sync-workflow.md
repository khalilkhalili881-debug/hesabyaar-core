# File Sync Workflow (v1.8.6)

Offline file uploads are drained by the pluggable Sync Engine (v1.8.3). The
file-storage module exposes `getUploadQueue(companyId)` returning files in
`pending_upload` or `sync_failed`, ordered by `createdAt`.

## Flow
1. `attachFile` writes blob + meta → state `pending_upload`.
2. Sync Engine dispatcher (registered per environment) calls
   `markUploadStart(uuid)` before transfer.
3. On success → `markUploadSuccess(uuid, serverRef)`.
4. On failure → `markUploadFailure(uuid, error)` (attempt counter bumped).
5. On divergence detected server-side → `markConflict(uuid, note)`.

## Retry & resume
- Failed uploads are re-picked automatically by `getUploadQueue`.
- `attempts` is monotonic and surfaced in the admin UI for triage.
- Interrupted transfers are safe to resume — blob + meta remain intact until
  a terminal state is written.

## Duplicate detection
- `uuid` prevents duplicate creates.
- Optional `checksum` may be populated by the dispatcher to short-circuit
  identical uploads.

## Download queue
Server-authoritative attachments are materialized locally by dispatchers
calling `attachFile` with `state` overridden to `uploaded` via
`markUploadSuccess` after write.
