# Inline Master Data Creation (v2.1.0)

Users must **never leave the current transaction** to create missing master data.
Every master-data lookup surfaces a `➕ Add New…` action that opens the existing
Create form inside a modal, then auto-selects the newly saved record.

## Covered lookups

| Module | Lookups |
|--------|---------|
| Accounting | Chart of Accounts · Cost Centers · Projects · Currencies · Banks · Cash Accounts · Payment Methods · Tax Codes · Fiscal Periods · Journal Types · Exchange Rates |
| Sales | Customer · Product · Warehouse · Salesperson · Price List · Payment Terms · Tax Profile · Shipping Method · Discount Profile · UoM · Brand · Category |
| Purchase | Supplier · Product · Warehouse · Expense Category · Purchase Terms · Currency · Tax · Brand · Category · Unit |
| Inventory | Product · Warehouse · Location · Category · Brand · Lot · Batch · Serial · Adjustment Reason · Stock Status |
| Treasury | Cash Account · Bank Account · Partner · Payment Method · Currency · Exchange Rate · Treasury Category |
| CRM | Lead · Customer · Contact · Industry · Activity · Campaign |
| HR | Employee · Department · Position · Payroll Component · Shift · Leave Type |

## Reuse rule

Adopters **must not duplicate forms**. The existing Create/Edit form component
(e.g. `PartnerForm`, `ProductForm`, ChartOfAccounts editor) is embedded in
`<InlineCreateDialog>` via an `inline` prop that hides page chrome and calls
`onSaved(row)`.

## Post-save contract

1. Server RPC returns the created row (must include `id`).
2. Consumer calls `controller.handleCreated(row)`.
3. Framework invalidates the configured React Query keys.
4. Framework pushes the id into the Recent store for the scope.
5. `onSelect(row)` fires — parent form field is updated.
6. Modal closes and focus returns to the originating field.
