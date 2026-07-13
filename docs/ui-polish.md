# HesabYaar ERP v1.9.3 — Enterprise UI Polish & Visual Excellence

**Release scope:** UI/UX only. Strictly additive. No changes to Core Platform, Accounting Engine, Reporting Engine, Business Logic, Journal Workflow, Posting Rules, Database Schema, or API Contracts.

## Goal

Raise every screen to a premium enterprise-grade experience comparable to SAP Fiori, Microsoft Dynamics 365, Oracle NetSuite and Odoo Enterprise, without changing any certified behaviour.

## Additive primitives shipped

| Primitive | Location | Purpose |
| --- | --- | --- |
| `EnterpriseDataTable` | `src/components/ui/enterprise-data-table.tsx` | Standardized table with sticky header, sortable columns, global search, pagination, row selection, bulk-action slot, CSV/Excel/PDF export, loading skeleton, empty state. |
| `FormSection`, `FormField`, `FormActions` | `src/components/ui/form-section.tsx` | Consistent form grouping, required indicators, inline validation, hint/error/success states. |
| `TableSkeleton`, `KpiGridSkeleton`, `FormSkeleton`, `PageSkeleton` | `src/components/ui/loading-skeleton.tsx` | Replace generic spinners with progressive skeleton loaders. |
| `ConfirmDialog` | `src/components/ui/confirm-dialog.tsx` | Tone-aware confirmation dialog (info / warning / danger). |

Existing primitives already in place and now formalized as the enterprise standard:

- `PageHeader`, `PageContainer`, `SectionCard` — `src/components/ui/page-header.tsx`
- `StatCard` — `src/components/ui/stat-card.tsx`
- `EmptyState` — `src/components/ui/empty-state.tsx`
- `DataToolbar` — `src/components/data-toolbar.tsx`
- `Skeleton` — `src/components/ui/skeleton.tsx`
- `sonner` toaster — `src/components/ui/sonner.tsx`

## Design tokens

All colour, spacing, radius, and shadow values continue to flow from `src/styles.css` semantic tokens (`--background`, `--foreground`, `--primary`, `--muted`, `--card`, `--destructive`, `--border`, …). New components never hardcode Tailwind palette colours.

## Adoption guidance

Pages can opt in incrementally. Replace bespoke `<table>` blocks with `<EnterpriseDataTable>` and bespoke form layouts with `<FormSection>` + `<FormField>` without touching data hooks or server functions. The certified data path (loader → hook → server function) remains untouched.

## Compliance

- No certified module was modified.
- No new dependency added.
- All primitives are additive and tree-shakeable.
- Version marker updated in `src/lib/administration/sections.ts` (About HesabYaar).
