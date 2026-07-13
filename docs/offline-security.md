# Offline Security — v1.8.1

## Tenant isolation
- Every local record key is prefixed with `companyId`.
- List and stat queries are scoped by `companyId` — no cross-tenant read path
  exists in the storage API.
- Clearing a company's cache never touches other companies.

## Session protection
- Offline preferences live in `localStorage` under `hesabyaar.offline.settings`
  (non-sensitive UX toggles only).
- Sensitive server credentials are never mirrored into local storage.
- On sign-out, callers should invoke `offlineStorage.clearAll()` (opt-in in
  v1.8.1; enforced when the sync engine ships in v1.8.2).

## Local encryption (preview)
- Preference `encryptLocalData` is exposed today so administrators can opt in.
- v1.8.2 will wire the flag to an on-device AES-GCM envelope for the `data`
  payload; `meta` remains plaintext to preserve indexed queries.

## Data isolation guarantees
- Company data separation: enforced by the `companyId` scope on every key.
- Branch data separation: `branchId` recorded on each record for downstream
  filtering by branch-scoped views.
- User isolation: `userId` recorded so shared devices can partition caches.

## What is *not* stored locally
- Access tokens, refresh tokens, service keys.
- RLS-protected server rows without a matching active-company scope.
- Any accounting posting result or immutable journal entry — the accounting
  engine remains authoritative and is never mirrored to local storage.
