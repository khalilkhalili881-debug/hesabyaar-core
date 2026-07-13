# Offline Inventory Workflow — v1.8.2

## Supported operations
- `stock_movement` — issue / receive
- `stock_transfer` — between warehouses or locations
- `stock_adjustment` — count corrections

Each captures line items with product description, quantity and (optionally)
unit cost.

## Integrity notes
- Offline records never mutate `inventory_balances`, `inventory_cost_layers`,
  or any certified stock table on the server.
- Physical stock impact happens only when the sync engine (v1.8.3) plays the
  transaction through the certified inventory pipeline.
- Duplicate protection: `txnId` (UUID) is stable across retries.

## Recommended offline usage
- Use offline stock transactions for capture in the field (warehouse floor,
  vans, remote branches).
- Reconcile from the Offline Queue view once connectivity returns.
