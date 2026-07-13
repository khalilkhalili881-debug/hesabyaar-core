# Customer Management (v1.9.1)

Dedicated CRM view over the certified `business_partners` table filtered to
`customer` and `customer_supplier` types. No accounting, posting, or ledger
logic is modified — this module reads from certified sources only.

## Routes
- `/sales/customers` — Customer directory with outstanding AR aging KPIs.
- `/sales/customers/$id` — Customer profile: statement, sales history,
  payment history, aging, contact details.
- Full record edit continues to use `/partners/$id`.

## Data sources (read-only)
- `business_partners` — identity, credit limit, status.
- `sales_invoices` — invoiced totals, paid, balance due.
- `treasury_transactions` (doc_type in `receipt`, `receipt_refund`) — payments.

## Reports
- Customer statement (period selectable).
- Customer aging buckets: Current, 1–30, 31–60, 61–90, 90+.
- Top customers (via `listTopPartners`).

## Permissions
Reuses `READ_ROLES` / `WRITE_ROLES` from `_helpers.ts`; company + branch
isolation enforced through existing RLS.
