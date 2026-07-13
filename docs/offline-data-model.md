# Offline Data Model — v1.8.1

## Prepared entities

Master data:
- companies, branches, warehouses
- customers, suppliers
- products, product_categories, units_of_measure
- chart_of_accounts

Transaction data:
- sales, purchases
- payments, receipts
- inventory_movements
- journal_references

Defined in `src/lib/offline/types.ts` as `OFFLINE_ENTITIES`.

## Record lifecycle (`SyncState`)
| State | Meaning |
|---|---|
| `created_local` | New record, never sent to server |
| `updated_local` | Existing server record edited offline |
| `pending_sync` | Queued for the sync engine |
| `synced` | Confirmed on the server |
| `sync_failed` | Last sync attempt errored (retryable) |
| `conflict` | Server version diverged; user action required |
| `archived` | Kept locally for reference, out of active views |

## Identification strategy
- Every record has a client-generated `localId` (UUID v4 via `crypto.randomUUID`).
- After a successful sync, the server-assigned id is stored as `serverId`.
- The composite key `(companyId, entity, localId)` guarantees uniqueness
  regardless of clock skew or duplicate submission.
- The sync engine (v1.8.2) will use `serverId` presence to decide between
  `INSERT` and `UPDATE`, and rely on `version` for optimistic concurrency.

## Concurrency + integrity
- `version` increments locally on every mutation.
- `updatedAt` is refreshed on every write.
- Conflicts are represented as a first-class `SyncState`, not silent overwrite.
