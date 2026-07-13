# Data Integrity Model — HesabYaar ERP v1.8.4

The data integrity model formalises the invariants HesabYaar must uphold
across the offline-first stack. It complements the Conflict Resolution engine
and does not alter any certified accounting, posting or reporting logic.

## Invariants

1. **No duplicate transactions.** Every offline transaction is stamped with a
   client-generated `txnId` (UUID). The sync engine uses this id as an
   idempotency key. A `duplicate_txn` conflict is opened when the server
   already knows the id.
2. **No lost updates.** Divergent edits raise an `update_update` conflict
   instead of overwriting either side.
3. **No corrupted records.** Local validation (`validateOfflineTxn`) runs
   before enqueueing. Server-side certified engines remain the ultimate
   authority.
4. **No invalid references.** Local drafts store partner and product ids as
   `local` and/or `server` variants; the sync engine reconciles them before
   posting.
5. **No broken relationships.** Delete/Update conflicts surface as a
   dedicated kind so the operator can decide whether the dependency chain is
   still valid.

## Version Snapshot

`ConflictVersionSnapshot` carries:

- `version` — numeric monotonic version, when the record has one.
- `updatedAt` — ISO-8601 timestamp from the source of truth.
- `deviceId` — device fingerprint captured on the local side.
- `userId` — actor identifier.
- `data` — payload used for field-level diff and merge previews.

## Field Classification

| Class            | Examples                                         | Merge behaviour       |
|------------------|--------------------------------------------------|-----------------------|
| Metadata         | `notes`, `description`, `tags`, `labels`         | Auto-mergeable        |
| Contact          | `phone`, `email`, `address`                      | Auto-mergeable        |
| Reference        | `reference`, `metadata`                          | Auto-mergeable        |
| Financial        | amounts, totals, currencies, account ids         | Never auto-mergeable  |
| Structural       | line items, journal lines, quantities            | Never auto-mergeable  |

Only fields listed as auto-mergeable participate in `canAutoMerge()`. If any
non-listed field diverged, the record must be resolved manually.

## Financial Data Protection

`FINANCIAL_RECORD_TYPES` enumerates the record types that receive strict
treatment: `sales_invoice`, `purchase_invoice`, `customer_payment`,
`supplier_payment`, `cash_receipt`, `journal_entry`, `inventory`.

For these records the Conflict Center disables the `Apply Merge` action and
`conflictStore.resolve('merge', …)` throws unless the operator supplied an
explicit merged payload. This guarantees that accounting-critical data is
never overwritten by an implicit rule.

## Duplicate Protection

The offline queue exposes `txnId` on every enqueued item. The sync engine
compares against the server-known set; a match short-circuits the run and
opens a `duplicate_txn` conflict. Local records are not deleted — the
operator explicitly decides whether the local copy should be discarded, kept
as a supplementary draft, or replayed.

## Referential Integrity

Local ids (`partnerLocalId`, `productLocalId`) coexist with server ids
(`partnerServerId`, `productServerId`) on offline transactions. When a
`delete_update` conflict is opened, the review UI surfaces the affected
references so the operator can pick a resolution that keeps the graph
consistent.

## Audit Trail

Every conflict carries a `history` array with `opened`, `reviewed`,
`resolved`, `rejected` and `note` events. In parallel, the Sync Log
(`syncLog.append`) records `conflict` and `info` outcomes so the
Synchronization Center and the Conflict Center show a consistent story.

## Test Matrix

- Multi-user edits on the same customer / supplier / product.
- Multi-device sync racing on the same offline transaction.
- Offline branch capturing invoices while HQ posts adjustments online.
- Financial transaction conflict rejects silent merges.
- Inventory movement conflict enforces strict rules.
- Recovery after a failed resolution — the record stays open and re-appears
  in the review queue until an operator commits a decision.
