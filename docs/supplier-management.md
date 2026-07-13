# Supplier Management (v1.9.1)

Dedicated procurement view over the certified `business_partners` table
filtered to `supplier` and `customer_supplier` types. Purely additive —
no changes to purchase workflows, posting rules, or reporting engine.

## Routes
- `/purchase/suppliers` — Supplier directory with outstanding AP aging KPIs.
- `/purchase/suppliers/$id` — Supplier profile: statement, purchase history,
  payment history, aging, contact details.
- Full record edit continues to use `/partners/$id`.

## Data sources (read-only)
- `business_partners` — identity, status, credit terms.
- `purchase_invoices` — invoiced totals, paid, balance due.
- `treasury_transactions` (doc_type in `payment`, `payment_refund`) — payments.

## Reports
- Supplier statement (period selectable).
- Supplier aging buckets: Current, 1–30, 31–60, 61–90, 90+.
- Top suppliers (via `listTopPartners`).

## Permissions
Reuses `READ_ROLES` / `WRITE_ROLES` from `_helpers.ts`; company + branch
isolation enforced through existing RLS.
