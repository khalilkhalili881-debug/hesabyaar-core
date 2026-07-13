# Offline Queue Design — v1.8.2

## Storage
Persisted through the v1.8.1 offline layer:
- IndexedDB store: `hesabyaar_offline.records`
- Entity: `offline_transactions`
- Key: `${companyId}::offline_transactions::${txnId}`

## Record shape (`OfflineTxn`)
```
txnId, kind, companyId, branchId, userId,
status: draft | pending_sync | syncing | synced | failed | conflict,
syncState (v1.8.1 lifecycle),
header { partnerName, reference, notes, currency, paymentStatus, paidAmount },
lines [{ description, quantity, unitPrice, discount, taxRate }],
subtotal, discountTotal, taxTotal, total,
createdAt, updatedAt, syncedAt,
retryCount, lastError
```

## Queue API (`offlineTxnQueue`)
- `save(txn)` — upsert, recomputes totals.
- `submit(txn)` — validates then marks `pending_sync`.
- `markSyncing / markSynced / markFailed / markConflict` — sync engine hooks.
- `list(companyId)` — newest first.
- `remove(txnId, companyId)` — deletes local copy.

## Validation (`validateOfflineTxn`)
- Company scope required.
- Partner required for invoices, payments, and partner upserts.
- Lines required for invoices and stock operations, each with description,
  positive quantity, non-negative unit price.
- Amount required for payments and cash receipts.

## Duplicate & retry safety
- Every txn has a client UUID (`crypto.randomUUID`).
- The sync engine will use `txnId` as an idempotency key on the server side.
- `retryCount` and `lastError` are surfaced in the UI so operators can spot
  a stuck record.

## Security
- Company + branch + user stamped on every record.
- Local storage keys are namespaced by `companyId` — no cross-tenant leakage.
- The queue never reads or writes certified server tables.
