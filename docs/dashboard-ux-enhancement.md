# HesabYaar ERP v1.5.2 — Dashboard & Role-Based UX Enhancement

Release: **v1.5.2**
Scope: **UX / presentation only** — no accounting, database, posting-rule, or
business-logic changes.

---

## 1. Summary

The main dashboard (`/dashboard`) was upgraded from a static 4-tile launcher
into a professional, role-aware ERP dashboard. It now surfaces the KPIs,
activity, alerts, and shortcuts each user actually needs on first open.

All data is read from existing certified server functions:

- `tradeDashboard` — sales & purchase totals, outstanding, order counts
- `getAccountBalances`, `listTreasuryTxns` — cash / bank balances & activity
- `inventoryDashboard`, `listAlerts` — stock value, units on hand, open alerts
- `partnersDashboard` — partner counts, credit exposure
- `getAllQuickActions` — permission-filtered quick-action registry

No new tables, columns, RPCs, or server functions were added.

---

## 2. Dashboard Changes

### 2.1 Header
- Time-aware greeting (`Good morning / afternoon / evening`).
- Active company name + current role.
- Persistent link to the Report Center.
- Mobile-safe two-column grid: title truncates; actions stay `shrink-0`.

### 2.2 Quick Actions Bar
- Reads from the navigation registry via `getAllQuickActions(role)`, so it
  automatically respects module-level `roles` gating.
- Shows up to 8 role-appropriate actions (Create Sales Invoice, Create
  Purchase Invoice, Receive Payment, Make Payment, Create Journal Entry,
  Add Customer / Supplier, Add Product, etc.).

### 2.3 Role-Aware Sections
Rendered based on the user's `role` from `useActiveCompany`:

| Role                | Section rendered      |
|---------------------|-----------------------|
| owner / admin       | Executive Overview    |
| accountant          | Accounting Overview   |
| manager             | Operations Overview   |
| viewer              | Summary (read-only)   |

### 2.4 Alerts
- Always-on **Business Alerts** card (auto-hides when zero open alerts).
- Sourced from `listAlerts({ status: "open" })` — same query already used by
  the Inventory Alerts screen. Shows the top 5, with a link to the full list.

### 2.5 Navigate Grid
- Consistent role-filtered shortcuts to the most-used destinations:
  Sales Invoices, Purchase Invoices, Treasury, Journals, Stock on Hand,
  Partners, Report Center.

---

## 3. Role Mapping

`useActiveCompany().role` values recognized: `owner`, `admin`, `accountant`,
`manager`, `viewer`.

| Role       | KPIs shown                                                                                     |
|------------|------------------------------------------------------------------------------------------------|
| owner/admin| Revenue, Expenses, Profit, Cash, Bank, Receivables, Payables, Inventory Value + 4 snapshots     |
| accountant | Receivables, Payables, Cash+Bank, Recent Txns + Treasury activity + Financial Reports shortcuts |
| manager    | Sales Invoices, Customer Outstanding, Purchase Invoices, Supplier Outstanding, Products, Units, Stock Value, Reorder Alerts |
| viewer     | Invoices, Invoiced Total, Outstanding                                                          |

Backend RLS + server-function role guards remain the source of truth. The
dashboard only hides UI that the current role would not be permitted to
read anyway.

---

## 4. UX Improvements

- **Loading states:** Skeletons on every KPI, mini-card, alerts card, and a
  full-page skeleton while the company membership is resolving.
- **Empty states:** Welcome / onboarding card when the user has no company;
  "Select a company" prompt when no active company; per-list empty messages.
- **Error safety:** All data queries are independent (`useQuery`), so a
  failure in one panel does not blank the dashboard.
- **Mobile:** Header uses the responsive `grid-cols-[minmax(0,1fr)_auto]`
  pattern; KPI grid is 2 columns on mobile, 3 on tablet, 4 on desktop.
  Shortcut tiles are 2 → 3 → 4 columns.
- **Discoverability:** Every section has a labeled title, mini-cards link to
  the corresponding module, and hover states reveal an "Open" affordance.
- **Consistency:** Uses existing shadcn primitives (`Card`, `Button`,
  `Badge`, `Skeleton`) so it inherits the certified design system.

The existing Command Palette (⌘K) and Quick Actions dropdown in the app
shell are unchanged and continue to complement the dashboard for global
search and any-page action launch.

---

## 5. Performance Notes

- All KPI queries run in parallel via TanStack Query, deduped across
  sections when the same key is used (e.g. `dash-trade-sales`).
- Each panel is `enabled` implicitly via `companyId` — nothing fetches
  before the active company is resolved.
- No `useEffect`+`fetch` patterns; loaders/servers are unchanged.
- No new indexes, columns, or joins — every call uses an existing certified
  read function.
- Bundle impact: single route file, ~13 KB added; no new dependencies.

---

## 6. Security

- The dashboard reads through existing server functions, all of which are
  wrapped in `requireSupabaseAuth` + `assertCompanyRole` and enforce
  company + branch isolation via RLS.
- The quick-action strip uses `getAllQuickActions(role)`, which honors the
  `roles` field on each navigation module — no privileged action is
  offered to a role that cannot execute it.
- The Executive / Accountant sections are rendered client-side by role, but
  even if bypassed the underlying data reads would be rejected by the
  backend role guard. UI gating is a UX convenience, not a security
  boundary.

---

## 7. Quality Assurance

- Accounting engine: untouched.
- Reporting calculations: untouched (dashboard only re-reads existing
  dashboard functions).
- Database schema: no migrations.
- Routes: only `/dashboard` was modified; no routes added, removed, or
  renamed.
- Certified modules: unaffected.

---

## 8. Files Changed

- `src/routes/_authenticated/dashboard.tsx` — rewritten as role-aware,
  data-driven dashboard.
- `docs/dashboard-ux-enhancement.md` — this document.

No other source files were modified.
