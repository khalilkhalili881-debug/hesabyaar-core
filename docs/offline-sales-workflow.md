# Offline Sales Workflow — v1.8.2

## User flow
1. Administration → Offline Transaction Queue → **New offline transaction**.
2. Pick `Sales Invoice`, choose customer, add lines (description, qty, price,
   discount %, tax %), set reference and notes.
3. Totals recompute live using the shared calculator
   (`calcOfflineTotals`) — the same formula shape as the certified trade
   editor. The server remains authoritative when synchronization runs.
4. **Save draft** keeps the record editable locally.
   **Queue for sync** validates required fields and moves it to
   `pending_sync`.

## Offline payments
- `customer_payment`, `supplier_payment` and `cash_receipt` are amount-only
  transactions. Validation requires a positive amount and a partner where
  applicable.

## Guardrails
- Company + branch scope stamped on every record.
- Client-generated `txnId` (UUID) provides duplicate protection across
  retries.
- Certified pricing, discount and tax engines are NOT replaced — the local
  totals are a UX preview. Final numbers come from the server on sync.
