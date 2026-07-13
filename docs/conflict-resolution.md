# Conflict Resolution — HesabYaar ERP v1.8.4

The Conflict Resolution & Data Integrity Engine handles situations where the
same record is edited from multiple sessions, devices, or branches while
offline-first workflows are in play. It is a strictly additive layer over the
Enterprise Sync Engine (v1.8.3) and never modifies certified accounting,
posting or reporting logic.

## Design Goals

- **Never lose data.** Divergent edits are captured, not silently overwritten.
- **Never corrupt financial state.** Journal entries, invoices, payments,
  receipts and inventory movements always require an explicit human decision.
- **Auditable.** Every detection, review and resolution is recorded with
  actor, timestamp and reason.
- **Company / branch isolated.** Conflict records live in the local IndexedDB
  store, scoped by `companyId` and, when applicable, `branchId`.

## Detection Signals

The `detectConflict()` primitive combines:

- **Record version** — monotonic version on both sides.
- **Updated timestamp** — server-authoritative `updatedAt`.
- **Device ID** — local device fingerprint captured in the offline queue.
- **User ID** — the actor that touched the record.
- **Transaction UUID** — the client-generated `txnId` used for duplicate
  detection.
- **Server version snapshot** — payload returned by the last sync attempt.

## Conflict Kinds

| Kind              | Trigger                                                        |
|-------------------|----------------------------------------------------------------|
| `create_create`   | Both sides created the same logical record independently.      |
| `update_update`   | Local and server both mutated a shared record.                 |
| `delete_update`   | One side deleted the record while the other kept editing it.   |
| `duplicate_txn`   | Server already has a row with the same client `txnId`.         |

## Supported Record Types

Customers, Suppliers, Products, Inventory, Sales, Purchases, Payments,
Receipts, Journal Entries and Offline Transactions.

## Resolution Options

1. **Keep Local Version**
2. **Keep Server Version**
3. **Merge Changes** — safe automatic merge for non-conflicting fields
4. **Manual Review** — decision documented but no data applied
5. **Administrator Decision** — escalated with an audit-recorded actor

Financial record types (`sales_invoice`, `purchase_invoice`,
`customer_payment`, `supplier_payment`, `cash_receipt`, `journal_entry`,
`inventory`) block silent `merge` calls. `conflictStore.resolve()` throws
unless an explicit `merged` payload is supplied.

## Automatic Merging

`canAutoMerge(type, fields)` returns true only when **all** changed fields are
purely descriptive metadata (`notes`, `description`, `tags`, `phone`, `email`,
`address`, `reference`, `metadata`, `labels`) **and** the record type is not
financial. `computeMerge()` then deterministically prefers server values on
shared keys and keeps local values on fields the server did not modify.

## Conflict Center

The Administration → Conflict Resolution Center (`/administration/conflicts`)
provides:

- Filtering by status (`open`, `reviewing`, `resolved`, `rejected`, `all`) and
  free-text search across record, type and transaction id.
- Side-by-side comparison of local and server payloads with changed fields
  highlighted.
- A safe merge preview, disabled for financial records.
- A history timeline of every action taken on the conflict.
- Recorded resolution with note.

## Integration Points

- `src/lib/offline/conflicts.ts` — types, detection, merge and store.
- `src/lib/offline/sync-log.ts` — writes an audit entry for every open /
  resolve action.
- `src/lib/offline/sync-engine.ts` — dispatchers may call `detectConflict()`
  and `conflictStore.open()` when the server reports divergence.
- `src/routes/_authenticated/administration/conflicts.tsx` — dashboard.

## Security & Isolation

Conflict records inherit the tenant isolation of the offline storage layer:
keys are scoped by `companyId`, and every read/write filters by the active
company. Branch scoping is preserved on the record for later RLS-enforced
server sync. Role-based visibility of the Conflict Center is delegated to the
existing Administration Center permissions.
