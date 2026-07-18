# Quick View (v2.1.0)

Every dropdown row exposes 👁 **Quick View**. Clicking it opens
`<QuickViewDrawer>` on the right side with a read-only summary of the record.

## Standard sections

Consumers render `<QuickViewSection>` blocks in this order:

1. **General Info** — Name, code, aliases, status.
2. **Financial Summary** — Balance, credit limit, currency, opening balance.
3. **Recent Transactions** — Last 5 documents referencing the record.
4. **Balance** — Current + aged buckets when applicable.
5. **Status** — Active / archived / on-hold badges.
6. **Created / Updated** — Timestamps.
7. **Audit Information** — Created by, updated by, immutable audit link.

## Contract

```tsx
const viewCtrl = useQuickView();

<QuickViewDrawer
  open={!!viewCtrl.viewingId}
  onOpenChange={(o) => (o ? null : viewCtrl.close())}
  title="Customer"
>
  {viewCtrl.viewingId ? <CustomerSummary id={viewCtrl.viewingId} /> : null}
</QuickViewDrawer>
```

## Rules

- Read-only. Any "Edit" action inside the drawer must invoke `onRequestEdit`
  from the parent lookup, never mutate directly.
- The drawer must not block the parent transaction.
- Data is fetched lazily on open (React Query with a dedicated key).
