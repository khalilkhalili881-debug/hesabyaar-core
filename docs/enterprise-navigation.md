# HesabYaar ERP v1.1.0 — Enterprise Navigation & UX Platform

Release: **v1.1.0 (additive)**
Status: **Shipped** — Core Platform / Accounting Engine / Reporting Engine unchanged.

## 1. Overview

v1.1.0 replaces the flat sidebar with a plugin-based, role-aware, configuration-driven
enterprise navigation shell inspired by SAP S/4HANA, Dynamics 365, NetSuite and
Odoo Enterprise. No business logic, API contract, DB schema, posting rule or
report was modified. All routes and permissions remain intact.

## 2. Application Shell

Files:
- `src/components/app-shell/AppShell.tsx` — top-level shell
- `src/components/app-shell/EnterpriseSidebar.tsx` — collapsible, categorized sidebar
- `src/components/app-shell/AutoBreadcrumbs.tsx` — module-aware breadcrumbs
- `src/components/app-shell/CommandPalette.tsx` — Ctrl/⌘+K global search
- `src/components/app-shell/QuickActionsMenu.tsx` — "New" quick-create menu
- `src/components/app-shell/NotificationCenter.tsx` — reads `alert_events`
- `src/components/app-shell/UserMenu.tsx` — profile, theme, density, locale, sign out

Header, left to right:
1. Menu toggle (mobile) / collapse toggle (desktop, ⌘B)
2. Breadcrumb trail (module-hierarchy aware)
3. Global search (⌘K / Ctrl+K)
4. Company switcher
5. Branch switcher
6. Quick Actions dropdown
7. Notification bell
8. User avatar → profile menu

Sidebar (desktop-collapsible, mobile-drawer):
- Favorites (per user, local)
- Recent items (per user, local)
- Categorized module tree with per-category collapse
- Per-item pin/unpin star

## 3. Plugin Navigation Framework

File: `src/lib/navigation/registry.ts`

### API

```ts
registerCategory({ id, label, icon, order, roles? })
registerModule({ id, label, to, icon, categoryId, order?,
                 roles?, featureFlag?, badge?, keywords?, quickActions? })
```

### Module contract

| field         | type                | notes                                      |
|---------------|---------------------|--------------------------------------------|
| id            | string              | globally unique                            |
| label         | string              | sidebar / palette label                    |
| to            | string              | route path                                 |
| icon          | LucideIcon          | any lucide-react icon                      |
| categoryId    | string              | one of registered categories               |
| order         | number              | sort within category (default 100)         |
| roles         | ModuleRole[]        | omit = visible to all authenticated users  |
| featureFlag   | FeatureFlag         | enabled / disabled / hidden / beta / premium / coming-soon / experimental |
| badge         | string              | small badge (e.g. "!" or "3")              |
| keywords      | string[]            | boosts palette search                      |
| quickActions  | QuickAction[]       | contribute to global "New" menu & palette  |

### Feature flags

`disabled`, `hidden`, `coming-soon` → hide from sidebar and search.
`beta`, `premium`, `experimental` → render a chip next to the label.

### Categories (v1.1.0)

Dashboard · Master Data · Business Partners · Products & Inventory · Sales ·
Purchasing · Treasury · Accounting · Reports & Analytics · Administration ·
System Settings.

### Registering a future module (plugin-style)

```ts
import { registerModule } from "@/lib/navigation/registry";
import { Rocket } from "lucide-react";

registerModule({
  id: "hr-employees",
  label: "Employees",
  to: "/hr/employees",
  icon: Rocket,
  categoryId: "administration",
  order: 50,
  featureFlag: "beta",
  roles: ["owner", "admin", "finance_manager"],
  keywords: ["staff", "people", "payroll"],
  quickActions: [
    { id: "qa-emp-new", label: "Add Employee", to: "/hr/employees/new", icon: Rocket },
  ],
});
```

Import the registration module once (e.g. from the shell entry) — the
sidebar, palette, breadcrumbs, and quick-action menu pick it up
automatically. No sidebar code is edited.

## 4. Role Navigation Matrix

Role checks are enforced client-side for menu visibility only.
RLS on the database is unchanged and remains the source of truth.

| Category            | owner | admin | finance_mgr | accountant | sales_mgr | purchase_mgr | warehouse_mgr | cashier | auditor | readonly |
|---------------------|:-----:|:-----:|:-----------:|:----------:|:---------:|:------------:|:-------------:|:-------:|:-------:|:--------:|
| Dashboard           |  ✓    |  ✓    |     ✓       |    ✓       |    ✓      |     ✓        |      ✓        |   ✓     |   ✓     |    ✓     |
| Master Data         |  ✓    |  ✓    |     ✓       |    ✓       |    ✓      |     ✓        |      ✓        |   ✓     |   ✓     |    ✓     |
| Business Partners   |  ✓    |  ✓    |     ✓       |    ✓       |    ✓      |     ✓        |      ✓        |   ✓     |   ✓     |    ✓     |
| Products & Inventory|  ✓    |  ✓    |     ✓       |    ✓       |    ✓      |     ✓        |      ✓        |   ✓     |   ✓     |    ✓     |
| Sales               |  ✓    |  ✓    |     ✓       |    ✓       |    ✓      |     ✓        |      ✓        |   ✓     |   ✓     |    ✓     |
| Purchasing          |  ✓    |  ✓    |     ✓       |    ✓       |    ✓      |     ✓        |      ✓        |   ✓     |   ✓     |    ✓     |
| Treasury            |  ✓    |  ✓    |     ✓       |    ✓       |    ✓      |     ✓        |      ✓        |   ✓     |   ✓     |    ✓     |
| Accounting          |  ✓    |  ✓    |     ✓       |    ✓       |    –      |     –        |      –        |   –     |  read   |    –     |
| Reports             |  ✓    |  ✓    |     ✓       |    ✓       |    ✓      |     ✓        |      ✓        |   ✓     |   ✓     |    ✓     |
| Administration      |  ✓    |  ✓    |    part.    |    –       |   part.   |     –        |      –        |   –     |   –     |    –     |
| System Settings     |  ✓    |  ✓    |     –       |    –       |    –      |     –        |      –        |   –     |   –     |    –     |

Owner/admin always sees everything. Individual accounting items further gate
via `roles` on the module (e.g. Approval Queue and Voucher Series exclude
`accountant`; Settings restricts to owner/admin).

## 5. Global Search (⌘K / Ctrl+K)

Sources searched in this order:
1. Recent pages (when query is empty)
2. Quick actions (registered by any visible module)
3. Modules & reports (filtered by role and feature flag)
4. Business partners — `business_partners.display_name` ILIKE (RLS-scoped)
5. Products — `products.name` / `sku` ILIKE (RLS-scoped)
6. Sales invoices — `sales_invoices.doc_no` ILIKE (RLS-scoped)

Entity search fires only when the query is ≥ 2 characters and a company is
active. All queries go through the standard `supabase` client, so existing
RLS policies fully apply.

## 6. Quick Actions

Registered per module via `quickActions`. v1.1.0 ships:
- Create Sales Invoice / Purchase Invoice / Journal Entry
- New Quotation / Sales Order / Purchase Order
- Add Customer / Supplier / Product
- Receive Payment / Make Payment
- Inventory Adjustment / Transfer Stock

Accessed via header "New" button and inside the command palette.

## 7. Favorites & Recent Items

`src/lib/navigation/user-prefs.ts`:
- `useFavorites()` — pin/unpin/reorder, stored in `localStorage`
- `useRecent()` — auto-populated by the shell on every route change
- `useTheme()`, `useDensity()`, `useLocale()` — user prefs
  synchronized to `<html>` (`.dark`, `data-density`, `dir`, `lang`)

## 8. Notification Center

Reads open `alert_events` for the active company, refreshed every 60s.
Clicking "View all" opens the existing `/reports/alerts` module. No new
tables introduced; no schema change.

## 9. Breadcrumbs

Auto-generated from the current path against the module registry.
Displays `Category → Module → …`. UUID-like path segments become "Detail".

## 10. Responsive & Accessibility

- Desktop (≥1024px): persistent collapsible sidebar (⌘B)
- Tablet (≥768px): drawer sidebar, breadcrumbs visible
- Mobile: drawer sidebar, icon search, quick-actions and profile stay in header
- Keyboard: ⌘K / Ctrl+K search, ⌘B / Ctrl+B collapse
- ARIA labels on all icon-only buttons
- Star toggle exposed with aria-label; focusable via keyboard
- `dir="rtl"` auto-applied for Pashto / Dari

## 11. Theme, Density, Locale

- Theme: light / dark (persisted, applied via `.dark` class on `<html>`)
- Density: comfortable / compact (persisted, applied via `data-density`)
- Locale: English / Pashto / Dari with automatic LTR ↔ RTL switching

## 12. Performance

- Sidebar / palette are computed with `useMemo`
- Entity search debounced by cmdk input and gated on ≥ 2 chars
- Notifications refetched at 60s intervals with React Query cache
- Sidebar state persisted (`localStorage`) — instant paint on reload
- No new network calls on initial render beyond alerts and existing data

## 13. Security

- All entity searches use the standard `supabase` client → RLS enforced
- Menu role checks are UX only; server-side policies unchanged
- No new tables, no new grants, no new RPCs
- Company / branch isolation continues via existing `useActiveCompany`

## 14. QA / Regression

- Existing routes: unchanged (same paths, same components)
- Existing accounting workflow: not touched
- Existing reporting engine: not touched
- Sign-out: still calls `queryClient.cancelQueries` → `clear` → `signOut` → redirect
- Onboarding gate: preserved

## 15. Deliverables

- Enterprise Navigation System — ✓
- Application Shell — ✓
- Plugin Navigation Framework — ✓
- Global Search — ✓
- Quick Actions — ✓
- Favorites & Recent — ✓
- Notification Center — ✓
- Responsive UX — ✓
- Documentation (this file) — ✓

## 16. Version

**HesabYaar ERP v1.1.0 — Enterprise Navigation & UX Platform**
Additive only. Core Platform, Accounting Engine, and Financial Reporting
Engine remain frozen and certified.
