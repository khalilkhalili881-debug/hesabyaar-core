# Enterprise Dropdown Guidelines (v2.1.0)

Mandatory checklist for every dropdown / lookup in HesabYaar ERP. New screens
**must** use `SmartLookup`; existing screens migrate opportunistically without
touching business logic.

## Required capabilities

- ✓ Search (typeahead, fuzzy, keyboard-navigable)
- ✓ Add New (inline modal, no navigation)
- ✓ Quick View (right-side drawer)
- ✓ Quick Edit (inline modal, reuses existing Edit form)
- ✓ Favorites (⭐, per-scope, persisted)
- ✓ Recent Items (last 8, per-scope)
- ✓ Keyboard Navigation (`↑ ↓ Enter Esc Tab`)
- ✓ Auto Selection after Create
- ✓ Automatic React Query cache invalidation
- ✓ Audit Logging (emitted by underlying Create/Edit RPCs — unchanged)
- ✓ Notifications (delivered through existing Notification Center)
- ✓ Offline Support (reads from cache, writes queue via offline engine)
- ✓ Mobile Support (popover clamps to viewport)

## Forbidden

- ❌ Duplicating an existing Create/Edit form. Always embed the canonical one.
- ❌ Blocking the parent transaction (modal must return focus on close).
- ❌ Hardcoding scope strings — reuse the module's canonical dotted scope.
- ❌ Modifying certified accounting logic to add lookup features.
- ❌ Bypassing permission checks — `onRequestCreate` / `onRequestEdit` are only
  passed when the caller can perform the action.

## Canonical scope naming

Dotted `<module>.<entity>`, e.g.

```
sales.customer        purchase.supplier      accounting.coa
sales.product         purchase.product       accounting.cost-center
inventory.warehouse   inventory.brand        treasury.bank
crm.lead              crm.contact            hr.employee
```

## Multi-language / multi-tenant

- SmartLookup labels use the standard i18n helpers via the consumer.
- Recent / Favorites keys already partition by scope; company partitioning is
  the consumer's responsibility (include `companyId` in the query key so
  invalidation is scoped correctly).

## Migration priority (recommended)

1. Sales Invoice · Purchase Invoice (highest transaction volume)
2. Journal Entry (Chart of Accounts + Cost Centers + Projects)
3. Treasury vouchers (Cash / Bank / Partner)
4. Inventory movements (Product / Warehouse / Location)
5. CRM & HR pickers
