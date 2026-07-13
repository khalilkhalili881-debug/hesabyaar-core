# Offline File Storage (v1.8.6)

Additive local-first storage for business attachments. Certified accounting,
reporting and business logic are not touched.

## Scope
- Product images
- Customer / supplier documents
- Sales / purchase invoice attachments
- Payment receipts, expense documents
- Inventory & company documents

## Architecture
- IndexedDB (`hesabyaar_offline_files`) with two object stores:
  - `file_meta` — `OfflineFileMeta` records (indexed by `uuid`, `companyId`, `state`, `relatedRecordId`)
  - `file_blobs` — raw `Blob` keyed by `uuid`
- In-memory fallback when IndexedDB is unavailable (SSR / private mode).
- Company-scoped queries (`companyId`) enforce tenant isolation.
- Public entry point: `src/lib/offline/file-storage.ts`, types in `file-types.ts`, re-exported via `src/lib/offline/index.ts`.

## Metadata
`OfflineFileMeta` tracks: `uuid`, `fileName`, `fileType`, `size`, `createdBy`,
`createdAt`, `updatedAt`, `relatedModule`, `relatedRecordId`, `companyId`,
`branchId`, `state`, `version`, `attempts`, `lastError`, `serverRef`,
`checksum`, `notes`.

## File states
`local_created → pending_upload → uploading → uploaded`
Failure paths: `sync_failed`, `conflict`, `archived`, `deleted`.

## Administration
`/administration/files` — File Storage Settings dashboard:
- Storage used vs soft cap
- Attach files (offline)
- Per-module listing with state badges
- Clear temporary files
- Apply retention policy
