# File Storage Security (v1.8.6)

## Isolation
- Every metadata row carries `companyId` and optional `branchId`.
- All list APIs filter by `companyId`; cross-tenant reads are impossible
  through the public API.

## Access control
- File operations are only exposed inside the `_authenticated` route tree,
  so an authenticated Supabase session is required before the UI mounts.
- Server-side authorization is delegated to the Sync Engine dispatcher and
  the certified RLS policies of the target module (untouched by this
  release).

## Encrypted storage readiness
- Blobs are stored opaquely; a future release may pipe them through
  `SubtleCrypto` (AES-GCM) using a company-scoped key wrapped by the
  session — the storage schema already tracks `version` and `checksum`
  fields required for authenticated encryption.

## Secure references
- Server references (`serverRef`) are never used as authoritative URLs by
  the client — the dispatcher must resolve short-lived signed URLs when a
  download is requested.
