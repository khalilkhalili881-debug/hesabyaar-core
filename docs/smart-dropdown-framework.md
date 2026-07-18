# Smart Dropdown Framework (v2.1.0)

Reusable enterprise-grade lookup UI. Every searchable dropdown in HesabYaar ERP
uses the same primitives so the UX matches SAP / NetSuite / D365 / Odoo:
search, add-new inline, quick view, quick edit, favorites, recent items,
keyboard navigation, auto-select on create.

## Modules

| Module | Path | Purpose |
|--------|------|---------|
| `SmartLookup` | `src/components/lookup/SmartLookup.tsx` | The dropdown itself |
| `InlineCreateDialog` / `InlineEditDialog` | `src/components/lookup/InlineDialogs.tsx` | Modal wrappers reusing existing Create/Edit forms |
| `QuickViewDrawer` | `src/components/lookup/QuickViewDrawer.tsx` | Right-side summary drawer |
| `useInlineCreate` / `useInlineEdit` / `useQuickView` | `src/lib/lookup/hooks.ts` | State + cache invalidation |
| `useLookupCache` | `src/lib/lookup/hooks.ts` | Reactive Favorites + Recent |
| Stores | `src/lib/lookup/stores.ts` | localStorage, SSR-safe |
| Search | `src/lib/lookup/search.ts` | Fuzzy scoring across code/name/alias/mobile/email/sku/barcode |

## Contract — `Searchable`

```ts
interface Searchable {
  id: string;
  label: string;       // Primary display
  sublabel?: string;   // Secondary (code, mobile, email, city …)
  keywords?: string[]; // Extra tokens fed to the ranker
}
```

## Canonical wiring inside a transaction

```tsx
const createCtrl = useInlineCreate<Customer>({
  onSelect: (c) => form.setValue("customerId", c.id),
  invalidateKeys: [["customers", companyId]],
  scope: "sales.customer",
});
const editCtrl = useInlineEdit<Customer>({ invalidateKeys: [["customers", companyId]] });
const viewCtrl = useQuickView();

<SmartLookup
  scope="sales.customer"
  items={customers}
  value={form.watch("customerId")}
  onChange={(id) => form.setValue("customerId", id)}
  onRequestCreate={createCtrl.requestOpen}
  onRequestEdit={editCtrl.edit}
  onRequestView={viewCtrl.view}
  placeholder="Select customer..."
  createLabel="Add customer"
/>

<InlineCreateDialog controller={createCtrl} title="Add customer">
  <PartnerForm mode="customer" inline onSaved={createCtrl.handleCreated} />
</InlineCreateDialog>
```

## Acceptance checklist per adopted dropdown

- ✓ Search (typeahead, fuzzy)
- ✓ Add New (inline modal, no navigation)
- ✓ Quick View (drawer)
- ✓ Quick Edit (inline modal)
- ✓ Favorites (⭐ toggle, persisted)
- ✓ Recent (last 8, per-scope)
- ✓ Keyboard navigation (↑ ↓ Enter Esc)
- ✓ Auto-select newly created record
- ✓ Automatic React Query cache invalidation
- ✓ Mobile viewport friendly

## Scopes

Use dotted scope keys so Favorites / Recent partition cleanly, e.g.
`sales.customer`, `purchase.supplier`, `accounting.coa`, `inventory.warehouse`,
`treasury.bank`, `crm.lead`.
