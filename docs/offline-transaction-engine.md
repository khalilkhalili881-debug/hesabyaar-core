# Offline Transaction Engine — v1.8.2

Additive infrastructure that lets HesabYaar capture core business
transactions on the device while offline, without touching the certified
accounting engine, posting rules, or reporting logic.

## Scope
- Local creation, validation, and queuing of business transactions.
- Presentation-only editor and queue viewer under the Administration Center.
- Reuses the v1.8.1 offline storage foundation for durability and tenant
  isolation.

## Supported transaction kinds
- `sales_invoice`, `purchase_invoice`
- `customer_payment`, `supplier_payment`, `cash_receipt`
- `stock_movement`, `stock_transfer`, `stock_adjustment`
- `customer_upsert`, `supplier_upsert`

## Lifecycle
`draft → pending_sync → syncing → synced` with `failed` and `conflict` as
first-class states. Each record carries a retry counter and last error.

## Non-goals for v1.8.2
- No server synchronization (ships in v1.8.3).
- No changes to certified sales, purchase, inventory, treasury or accounting
  posting logic. Server-side workflows remain authoritative when sync runs.
