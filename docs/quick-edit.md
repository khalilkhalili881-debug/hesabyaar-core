# Quick Edit (v2.1.0)

Any dropdown row exposes ✏ **Quick Edit** on hover / keyboard focus. Clicking
it opens the existing Edit form in an `<InlineEditDialog>`, without leaving
the current transaction.

## Contract

```tsx
const editCtrl = useInlineEdit<Customer>({
  invalidateKeys: [["customers", companyId]],
});

<InlineEditDialog
  open={!!editCtrl.editingId}
  onOpenChange={(o) => (o ? null : editCtrl.close())}
  title="Edit customer"
>
  {editCtrl.editingId ? (
    <PartnerForm id={editCtrl.editingId} inline onSaved={editCtrl.handleSaved} />
  ) : null}
</InlineEditDialog>
```

## Guarantees

- No page navigation.
- No loss of parent form state.
- On save, the affected query keys are invalidated and the lookup refreshes.
- If the edited record is the currently selected value, its display refreshes
  automatically (SmartLookup re-derives from `items`).
- Permission-gated: consumers pass `onRequestEdit` only if the caller has write
  permission for the target module.
