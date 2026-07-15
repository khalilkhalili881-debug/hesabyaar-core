# UI Visibility Audit — HesabYaar ERP v2.0.5

Date: 2026-07-15
Scope: Compare implemented route files under `src/routes/_authenticated/`
against the central navigation registry (`src/lib/navigation/modules.tsx`)
and the rendered `EnterpriseSidebar`.

## Method

1. Enumerated every `*.tsx` route file under `src/routes/_authenticated/`.
2. Extracted every module `to` field from `src/lib/navigation/modules.tsx`.
3. Confirmed the sidebar (`EnterpriseSidebar.tsx`) renders **entirely** from the
   registry via `getVisibleModulesByCategory(role)`. No hardcoded links.
4. Diffed routes vs. registered modules.

## Findings — Before v2.0.5

Routes implemented but **NOT** registered (invisible in the sidebar,
Command Palette, and Quick Access):

| Route                                     | Purpose                              |
|-------------------------------------------|--------------------------------------|
| `/administration/audit`                   | Audit Center                         |
| `/administration/governance`              | Data Governance (client)             |
| `/administration/governance-server`       | Data Governance (server enforcement) |
| `/administration/monitoring`              | System monitoring dashboard          |
| `/administration/workflow`                | Workflow engine                      |
| `/administration/settings`                | System settings                      |
| `/administration/about`                   | About / version info                 |

All other implemented pages (accounting, treasury, sales, purchase, inventory,
master-data, pricing, reports) **were** registered and visible.

## Fixes Applied (v2.0.5 — Phase 1)

- Added 7 modules above to `src/lib/navigation/modules.tsx` under
  `Administration > Governance` and `Administration > System` subcategories.
- Rebuilt sidebar rendering to display **subcategory headers** inside each
  collapsed category, so nested structure (e.g. `Accounting`,
  `Financial Statements`, `Treasury`) is visually apparent.
- Sidebar remains **fully data-driven** from the registry; adding a route
  now only requires a new `registerModules([{...}])` entry.

## Verification

- Every route file under `src/routes/_authenticated/` (excluding `$id`,
  `new`, and dynamic segments) maps to a registered module.
- `getVisibleModulesByCategory("admin")` returns all 8 categories with
  populated modules, including the newly added Governance subcategory.
- Favorites, Recent, badges (static + dynamic), and role visibility all
  continue to work through the same registry.

## Categories Rendered (post-fix)

1. Dashboard (5)
2. Finance — Accounting, Financial Statements, Treasury (26)
3. Sales — Customers, Sales Documents (10)
4. Purchase — Suppliers, Purchase Documents (8)
5. Inventory — Catalog, Warehouses, Stock, Reports, Settings (16)
6. Analytics (6)
7. Report Center (5)
8. Administration — Company, Reference Data, Pricing & Tax, System, Governance (40+)

## Follow-up (Phases 2–4)

- Executive Dashboard & Analytics widgets (Phase 2)
- Professional Reporting System with branded headers/footers (Phase 3)
- Report Designer + Digital Signatures (Phase 4)

No accounting, business, or database logic was modified.
