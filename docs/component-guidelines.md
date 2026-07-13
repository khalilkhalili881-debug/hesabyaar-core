# Component Guidelines — v1.9.3

Authoritative usage guide for the enterprise UI primitives. Follow these to keep every screen visually consistent.

## Page shell

```tsx
<PageContainer>
  <PageHeader
    icon={<Users className="h-5 w-5" />}
    title="Customers"
    description="Manage your customer directory."
    actions={<Button>New Customer</Button>}
  />
  <SectionCard title="Directory">
    …
  </SectionCard>
</PageContainer>
```

- Never wrap a page in a bespoke `<div className="p-6">` — use `PageContainer`.
- Use exactly one `PageHeader` per route.

## Data tables

```tsx
<EnterpriseDataTable
  exportName="customers"
  rows={rows}
  getRowId={(r) => r.id}
  columns={[
    { key: "name",   header: "Name",    cell: (r) => r.name, sortable: true, sticky: true },
    { key: "email",  header: "Email",   cell: (r) => r.email, sortable: true },
    { key: "balance", header: "Balance", cell: (r) => formatMoney(r.balance),
      value: (r) => r.balance, align: "right", sortable: true },
  ]}
  selectable
  bulkActions={(rows) => <Button size="sm" variant="outline">Export {rows.length}</Button>}
  emptyTitle="No customers yet"
  emptyDescription="Create your first customer to get started."
  emptyAction={<Button>New Customer</Button>}
/>
```

Notes:
- `value` is used for sorting, search, and exports; supply it when the cell renders a component.
- `sticky` on the first column pins it while scrolling horizontally.
- Loading state is handled internally when `loading` prop is `true`.

## Forms

```tsx
<FormSection title="Basic information" description="Required to save this record." columns={2}>
  <FormField label="Name" htmlFor="name" required hint="Legal display name">
    <Input id="name" value={name} onChange={…} />
  </FormField>
  <FormField label="Email" htmlFor="email" error={errors.email}>
    <Input id="email" type="email" value={email} onChange={…} />
  </FormField>
  <FormField label="Notes" span={2}>
    <Textarea value={notes} onChange={…} />
  </FormField>
</FormSection>
<FormActions>
  <Button variant="outline">Cancel</Button>
  <Button>Save</Button>
</FormActions>
```

## Cards

- KPI: `StatCard`
- Report / dashboard section: `SectionCard`
- Ad-hoc content: raw `Card` from `@/components/ui/card` — but prefer the two above.

## Empty states

Always provide illustration/icon, explanation, and a primary action:

```tsx
<EmptyState
  icon={<Boxes className="h-8 w-8" />}
  title="No products"
  description="Import your catalog or add a product manually."
  action={<Button>Add product</Button>}
/>
```

## Loading

- Use `PageSkeleton` for full route loading.
- Use `TableSkeleton`, `KpiGridSkeleton`, `FormSkeleton` for sub-sections.
- Never render a lone spinner as the only loading state.

## Notifications

- Success / info / warning / error → `toast.success | toast | toast.warning | toast.error` from `sonner`.
- Confirmations → `ConfirmDialog` with tone `info | warning | danger`.

## Icons

- Single library: `lucide-react`. Size default 16–20 px inside buttons, 20–24 px in page headers, 32 px in empty states.

## Buttons

- Use built-in variants: `default`, `secondary`, `outline`, `ghost`, `destructive`, `link`.
- Icon-only buttons MUST include `aria-label`.

## Accessibility

- Every interactive element reaches keyboard focus.
- Focus rings must remain visible — do not `outline-none` without `outline-hidden` fallback.
- Tap targets `min-h-11 min-w-11` on primary mobile controls.
