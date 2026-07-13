# HesabYaar ERP — Complete System Overview

**Document type:** Technical + Business Overview (Documentation Only)
**Release tag:** HesabYaar ERP System Documentation Audit
**Scope:** Analysis and documentation only. No code, schema, or business-logic changes.

**Certification baseline at time of writing:**

- Core Platform v1.0.0 — Frozen and Certified
- Accounting Engine — Certified (100/100)
- Financial Reporting Engine v1.0.1 Final — Certified
- Enterprise Navigation & UX v1.1.1 — Certified (99/100)
- Production Readiness v1.2.0 — Approved (95/100)
- Business Pilot v1.3.0 — Passed (96/100)
- Go-Live Certification v1.4.0 — Production Ready Certified (97/100)
- Production Operations v1.5.0 — Completed
- Real Production Usage Review v1.5.1 — Completed (Usage 96, UX 95, Stability 97, Business 96)

---

## 1. Executive Overview

**What HesabYaar ERP is.** HesabYaar is a modern, multi-company, multi-branch ERP platform that unifies accounting, financial reporting, inventory, sales, purchasing, treasury, partner (customer/supplier) management, pricing, and master data into a single operational system with a certified double-entry Accounting Engine at its core.

**Target users.**
- Small and mid-sized businesses that need real accounting, not just bookkeeping.
- Trading, distribution, retail, wholesale, and services businesses.
- Finance teams, warehouse teams, sales/purchase operators, and executives.
- Multi-branch, multi-warehouse organizations needing central control.

**Supported business types.** Trading, wholesale, retail-back-office, distribution, services, and light manufacturing (through inventory + trade docs). POS, HR, and Payroll are out of scope in the current certified release.

**Value proposition.**
- Certified double-entry accounting with enforced balanced journals.
- Financial reports (P&L, Balance Sheet, Trial Balance, Cash Flow, KPIs, Aging, Budget vs Actual, Forecast vs Actual) that always reconcile to the ledger.
- Full operational modules (inventory, trade, treasury, pricing, partners, products) that post automatically to the ledger.
- Enterprise navigation, global search, favorites, notifications, and role-based access.
- Company + branch isolation enforced at the database (RLS) layer.

**Maturity level.** Production Ready Certified (v1.4.0). All core modules are stable, tested, and running in real business operation (v1.5.1 review).

**Production readiness status.** Approved for production use. Remaining items are operational (custom domain, error-tracking channel, DR runbook rehearsal, backup RPO confirmation, HIBP leaked-password protection).

---

## 2. Complete Module Inventory

Each module below is currently shipped and operational.

### Accounting
- **Purpose:** Certified double-entry accounting engine and books of account.
- **Main features:** Chart of Accounts, Account Types, Currencies, Fiscal Years, Accounting Periods, Voucher Series, Journal Entries (with approval queue), Recurring Journals, Posting Rules, Accounting Settings.
- **Users:** Finance, Accounting, Controllers.
- **Connects to:** All modules — every posted business document creates journal entries here.
- **Entities:** `accounts`, `account_types`, `journal_entries`, `journal_lines`, `currencies`, `fiscal_years`, `accounting_periods`, `voucher_series`, `posting_rules`, `recurring_journals`.
- **Status:** Certified.

### Financial Reporting
- **Purpose:** Reconciled reporting and analytics from posted journal activity.
- **Main features:** CFO Dashboard, Trial Balance, Comparative P&L, Balance Sheet, Cash Flow Summary, Ledger, Aging (AR/AP), Tax Summary, Inventory Valuation, Treasury Position, Bank Reconciliation, Equity Changes, Expense Summary, Budget vs Actual, Forecast vs Actual, Executive Alerts, Report Templates, Saved Reports, Schedules, Analytics.
- **Users:** Executives, Finance, Auditors.
- **Connects to:** Accounting (posted ledger), Treasury, Inventory, Pricing.
- **Entities:** `budgets`, `forecasts`, `report_templates`, `report_favorites`, `alert_configs`, `alert_events`, plus read-only RPCs over ledger tables.
- **Status:** Certified.

### Inventory
- **Purpose:** Stock management, valuation, and movement.
- **Main features:** Stock levels, transactions (receipts, issues, transfers, adjustments), batches, serials, physical counts, low-stock alerts, warehouse locations, inventory settings.
- **Users:** Warehouse, Purchasing, Sales operations.
- **Connects to:** Products, Warehouses, Trade, Accounting.
- **Entities:** `stock_levels`, `stock_transactions`, `stock_transaction_lines`, `batches`, `serials`, `stock_counts`, `warehouse_locations`.
- **Status:** Certified.

### Products
- **Purpose:** Product catalog and product-level configuration.
- **Main features:** Product master, categories/subcategories, barcodes, product dashboard, per-product tax/pricing hooks.
- **Users:** Product managers, Purchasing, Sales.
- **Connects to:** Inventory, Pricing, Trade.
- **Entities:** `products`, `product_categories`, `product_subcategories`, `barcodes`.
- **Status:** Certified.

### Partners (Customers & Suppliers)
- **Purpose:** Unified partner directory for customers and suppliers.
- **Main features:** Partner records, categories, dashboard, per-partner terms.
- **Users:** Sales, Purchasing, Finance.
- **Connects to:** Trade, Treasury, Accounting, Reporting.
- **Entities:** `partners`, `customer_categories`, `supplier_categories`, `payment_terms`.
- **Status:** Certified.

### Trade (Sales & Purchasing documents)
- **Purpose:** Trade document lifecycle — quotes, orders, invoices, receipts on the sales side; RFQs, POs, GRNs, bills on the purchasing side.
- **Main features:** Trade doc editor, list pages, document flow, posting to ledger and inventory.
- **Users:** Sales, Purchasing.
- **Connects to:** Partners, Products, Inventory, Treasury, Accounting.
- **Entities:** `trade_documents`, `trade_document_lines`, series links.
- **Status:** Certified.

### Treasury
- **Purpose:** Cash, bank, receipts, payments, transfers, FX, cheques, cashier sessions.
- **Main features:** Accounts, Receipts, Payments, Transfers, FX deals, Cheques, Sessions.
- **Users:** Cashiers, Finance.
- **Connects to:** Partners, Trade, Accounting.
- **Entities:** `treasury_accounts`, `receipts`, `payments`, `transfers`, `fx_deals`, `cheques`, `cashier_sessions`.
- **Status:** Certified.

### Pricing & Tax
- **Purpose:** Price lists, price rules, discount rules, promotions, coupons, campaigns, tax jurisdictions, tax groups, tax exemptions, price approvals, price history, evaluator.
- **Users:** Sales, Pricing managers, Finance.
- **Connects to:** Products, Trade, Accounting.
- **Entities:** `price_lists`, `price_rules`, `discount_rules`, `promotions`, `coupons`, `campaigns`, `tax_jurisdictions`, `tax_groups`, `tax_exemptions`.
- **Status:** Certified.

### Master Data
- **Purpose:** Reference/lookup data used across all modules.
- **Main features:** Brands, colors, sizes, tags, cost centers, countries, departments, projects, manufacturers, measurement categories, units of measure, payment methods, payment terms, shipping methods, tax categories, tax rates, expense/income categories, custom fields, warehouses & locations, discount groups.
- **Users:** Admins, Ops leads.
- **Connects to:** Every operational module.
- **Status:** Certified.

### Enterprise Navigation & UX
- **Purpose:** Unified shell — sidebar, command palette, quick actions, breadcrumbs, notifications, user menu, module registry, per-user navigation preferences.
- **Users:** All users.
- **Status:** Certified (v1.1.1).

### Onboarding, Auth, Dashboard
- **Purpose:** Sign-in, company setup, home dashboard.
- **Status:** Certified.

---

## 3. Core Platform Architecture

**Application structure.** Single TanStack Start v1 app (React 19 + Vite 7). File-based routing under `src/routes/`, with `_authenticated/` gating all business routes. Server logic runs as TanStack `createServerFn` server functions on an edge runtime; public HTTP endpoints live under `src/routes/api/public/*`.

**Frontend architecture.**
- Route tree: `src/routes/` (auto-generated `src/routeTree.gen.ts`).
- App shell: `src/components/app-shell/*` — Enterprise Sidebar, Command Palette, Quick Actions, Notification Center, User Menu, Auto Breadcrumbs.
- Module surfaces: `src/routes/_authenticated/<module>/*` pages, backed by `src/lib/<module>/*.functions.ts` server functions and `src/lib/<module>/hooks.ts` client hooks.
- Styling: Tailwind v4 via `src/styles.css`; shadcn-based semantic tokens.
- Data-fetching pattern: TanStack Query — loaders `ensureQueryData`, components `useSuspenseQuery`.

**Backend architecture.**
- Server functions (`createServerFn`) for all app-internal reads/writes, wrapped by an auth middleware that provides an authenticated Supabase client, `userId`, and claims.
- Public webhook / cron endpoints in `src/routes/api/public/*` with signature verification.
- Business rules live in Postgres — `SECURITY DEFINER` RPCs for reporting, posting, and cross-table integrity.

**Database architecture.** Lovable Cloud (Postgres) with strict Row-Level Security on every business table. Reporting reads only `posted` journal activity, guaranteeing reconciliation.

**Security model.**
- Auth via Lovable Cloud identity.
- Company + branch isolation via `is_company_member` / `has_role` checks in RLS policies.
- Roles stored in a dedicated `user_roles` table (never on profiles).
- `SECURITY DEFINER` functions gate all cross-tenant reads.
- Explicit `GRANT`s on every public-schema table.

**Plugin architecture.** Navigation is driven by a module registry (`src/lib/navigation/modules.tsx`, `registry.ts`), allowing modules to declare their sidebar entries, icons, and permissions. User-level preferences (`user-prefs.ts`) persist reordering, pinning, and favorites.

**Feature flags & configuration.** Trade and Treasury use `config.ts` files to declare per-doc-type behavior. Accounting settings, voucher series, and posting rules act as tenant-level configuration surfaces.

---

## 4. Accounting System Explanation

**Chart of Accounts.** Hierarchical, typed by Account Type (Asset, Liability, Equity, Income, Expense). Multi-currency capable. Company-scoped.

**Journal Entries.** Header + lines. Each entry belongs to a voucher series, references a period, and must balance (`sum(debit) = sum(credit)`). States: draft → pending approval → posted (→ reversed). Only `posted` entries hit the ledger.

**Posting Engine.** Business documents (trade, treasury, inventory adjustments, recurring templates) generate journal entries through posting rules. Posting rules map document types to debit/credit account patterns.

**Debit/Credit logic.** Standard accounting normal balances by account type; the engine enforces balance and forbids posting into closed periods.

**General Ledger.** Derived from posted journal lines. Every reporting RPC (`SECURITY DEFINER`) filters on `posted` and on `is_company_member`.

**Trial Balance.** Aggregation of ledger balances by account. Always ties to the journal because it reads the same posted source.

**Financial Statements.** P&L (comparative), Balance Sheet, Cash Flow Summary — all derived from posted ledger, all reconciled by construction.

**Period controls.** Fiscal Years → Accounting Periods (Open / Locked / Closed). Posting into non-open periods is rejected.

**Audit trail.** Every posted entry keeps voucher number, user, timestamp, source document link, and cannot be edited in place — corrections are via reversing entries.

**Complete flow.**
```text
Business event (trade doc / treasury movement / inventory adjustment / recurring)
      │
      ▼
Posting rule maps to accounts + amounts
      │
      ▼
Draft Journal Entry (balanced, period-valid, series-numbered)
      │
      ▼   (approval where required)
Posted Journal Entry  ──►  General Ledger (posted lines)
                              │
                              ▼
                     Trial Balance, P&L, Balance Sheet,
                     Cash Flow, KPIs, Aging, Analytics
```

---

## 5. Financial Reporting System

**Reports shipped.**
- CFO Dashboard, Executive Alerts.
- Trial Balance, Ledger.
- Comparative P&L, Balance Sheet, Equity Changes, Cash Flow Summary.
- Aging (AR / AP), Bank Reconciliation, Treasury Position.
- Inventory Valuation, Tax Summary, Expense Summary.
- Budget vs Actual, Forecast vs Actual.
- Report Templates, Saved Reports (favorites), Schedules, Analytics.

**Dashboards & KPIs.** `KpiGrid`, `TrendChart`, `PeriodPicker` render period-comparable KPI snapshots produced by reporting RPCs. The Insights engine (`src/lib/reports/insights.ts`) turns KPI snapshots into plain-language observations.

**Drill-down.** Aggregates link back through account → journal entry → source document.

**Exports.** Reports export via `src/lib/export.ts` (CSV/print-friendly), respecting the current filters.

**Budget vs Actual / Forecast vs Actual.** Compare posted actuals against `budgets` / `forecasts` tables at the account and period grain.

**Aging.** AR/AP aging derived from partner-scoped ledger balances by due date bucket.

**How reports get data.** Client route → `useSuspenseQuery` → server function → `SECURITY DEFINER` RPC → posted ledger. No client-side aggregation of raw ledger rows.

**Reconciliation.** Because every report reads the same posted journal source and the engine forbids unbalanced posting, reports reconcile by construction — no separate reconciliation job is required.

---

## 6. Business Operations Modules

### Sales
- **Workflow:** Quote → Sales Order → Delivery/Issue → Sales Invoice → Receipt.
- **Screens:** Trade document list + editor, partner picker, product picker, pricing evaluator.
- **Purpose:** Capture demand and revenue.
- **Accounting impact:** Invoice posts AR + Revenue + Tax; delivery posts COGS + Inventory reduction; receipt posts Cash/Bank + AR clearing.

### Purchasing
- **Workflow:** RFQ → Purchase Order → GRN → Purchase Bill → Payment.
- **Screens:** Trade doc pages configured for purchase types.
- **Purpose:** Procure goods/services.
- **Accounting impact:** GRN increases inventory; bill posts AP + Expense/Inventory + Tax; payment posts Cash/Bank + AP clearing.

### Inventory
- **Workflow:** Receipt / Issue / Transfer / Adjustment / Count.
- **Purpose:** Physical stock accuracy and valuation.
- **Accounting impact:** Movements post to Inventory and offset accounts per posting rules.

### Treasury
- **Workflow:** Receipt, Payment, Transfer, FX deal, Cheque lifecycle, Cashier session open/close.
- **Purpose:** Manage cash and bank.
- **Accounting impact:** Every treasury doc posts a balanced journal entry to cash/bank plus counterparty account.

### Customers / Suppliers (Partners)
- **Workflow:** Create partner → assign category/terms → transact.
- **Purpose:** Centralize AR/AP counterparties.
- **Accounting impact:** Determines control accounts and terms for downstream trade/treasury docs.

### Expenses
- **Workflow:** Expense capture (via purchase bill or direct journal) → Payment.
- **Purpose:** Cost recording.
- **Accounting impact:** Debits expense category, credits AP or Cash.

### Payments
- **Workflow:** Payment (out) / Receipt (in), optionally linked to trade docs.
- **Purpose:** Money movement.
- **Accounting impact:** Clears partner balances against cash/bank.

---

## 7. Inventory System

- **Products:** Catalog with categories/subcategories, barcodes, UoM, tax categories.
- **Categories:** Two-level (category / subcategory) for reporting and pricing.
- **Warehouses:** Multiple warehouses per company; each with locations.
- **Stock movement:** Receipts, Issues, Transfers, Adjustments, Counts — all through the stock transactions engine.
- **Stock valuation:** Reflected in Inventory Valuation report; ties to Inventory control account in the ledger.
- **Transfers:** Warehouse-to-warehouse, in-transit tracked.
- **Adjustments:** Reason-coded, posted to variance accounts.
- **Reports:** Inventory Valuation, Low-Stock Alerts, Counts reconciliation.

---

## 8. User Management & Security

- **Roles:** Stored in `user_roles` (never on profile). Checked via `has_role(user_id, role)` (`SECURITY DEFINER`).
- **Permissions:** Enforced in server functions (`requireSupabaseAuth` + role checks) and RLS policies.
- **Company isolation:** All business tables carry `company_id`; every policy requires `is_company_member(company_id)`.
- **Branch isolation:** Where relevant (treasury sessions, warehouse ops), branch scoping is added on top of company scoping.
- **RLS:** Enabled on every public business table with explicit `GRANT`s.
- **Authentication:** Lovable Cloud auth; sessions attached to server functions via the auth middleware.
- **Authorization:** Server functions declare `read` / `write` / `settings` / `admin` permissions and call role checks before mutating.

**Role matrix (typical).**

| Capability                | Viewer | Operator | Manager | Accountant | Admin |
|---------------------------|:------:|:--------:|:-------:|:----------:|:-----:|
| View dashboards & reports |   ✓    |    ✓     |    ✓    |     ✓      |   ✓   |
| Create trade documents    |        |    ✓     |    ✓    |            |   ✓   |
| Approve trade / journals  |        |          |    ✓    |     ✓      |   ✓   |
| Post journals             |        |          |         |     ✓      |   ✓   |
| Manage master data        |        |          |    ✓    |            |   ✓   |
| Manage users & roles      |        |          |         |            |   ✓   |
| Configure settings        |        |          |         |            |   ✓   |

---

## 9. Navigation & User Experience

- **Enterprise sidebar:** Grouped modules from the navigation registry; supports pinning, reordering, and per-user preferences.
- **Plugin navigation:** Modules register entries; adding a module surfaces automatically.
- **Global search:** Command palette (`Cmd/Ctrl+K`) covers routes, documents, partners, products.
- **Quick actions:** Contextual create-actions (new invoice, new payment, new product…).
- **Favorites:** Saved reports and preferred navigation entries.
- **Notifications:** Notification center for alerts, approvals, schedules.
- **Themes:** Semantic tokens; light/dark support.
- **Localization:** UI is localization-ready via semantic strings.
- **Mobile support:** Responsive shell; compact toolbar under review per v1.5.1 feedback.

---

## 10. Database Overview

**Main table groups.**
- **Accounting:** accounts, account types, journal entries, journal lines, currencies, fiscal years, periods, voucher series, posting rules, recurring journals.
- **Reporting:** budgets, forecasts, report templates, report favorites, alert configs, alert events.
- **Inventory:** stock levels, stock transactions/lines, batches, serials, counts, warehouse locations.
- **Products & Master Data:** products, categories, subcategories, brands, sizes, colors, UoM, tax categories/rates, payment methods/terms, etc.
- **Partners:** partners, customer/supplier categories.
- **Trade:** trade documents, trade document lines.
- **Treasury:** treasury accounts, receipts, payments, transfers, FX deals, cheques, cashier sessions.
- **Pricing & Tax:** price lists, price rules, discount rules, promotions, coupons, campaigns, tax jurisdictions, tax groups, tax exemptions.
- **Security:** user_roles, company membership.

**Relationships.** Trade → Partners, Products, Inventory, Treasury; Treasury → Partners, Accounting; Inventory → Products, Warehouses, Accounting; Reporting → Accounting (read-only, posted).

**Data flow.** Operational modules generate documents → posting engine creates balanced journal entries → posted ledger feeds reporting RPCs → UI.

**Security controls.** RLS on every business table; `SECURITY DEFINER` RPCs for cross-cutting reads; explicit GRANTs; role-gated server functions.

---

## 11. Complete Business Flow Examples

### Example 1 — Purchase, Receive, Pay
1. Create Purchase Order for supplier.
2. Receive goods (GRN) → inventory increases; posting: Dr Inventory / Cr GR-IR (or AP-clearing).
3. Enter Purchase Bill → posting: Dr GR-IR + Tax / Cr AP.
4. Pay supplier (Treasury Payment) → posting: Dr AP / Cr Bank.
5. Reports: AP Aging shrinks, Inventory Valuation grows, Cash Flow shows outflow, P&L unaffected until goods are sold.

### Example 2 — Sale, Deliver, Collect
1. Create Sales Invoice → posting: Dr AR / Cr Revenue + Cr Tax Payable.
2. Deliver goods → posting: Dr COGS / Cr Inventory.
3. Receive customer payment → posting: Dr Bank / Cr AR.
4. Profit = Revenue − COGS, visible in P&L; margin visible in Analytics.

### Example 3 — Expense & Payment
1. Enter Expense (via bill or direct journal) → posting: Dr Expense / Cr AP (or Cash).
2. Pay expense → posting: Dr AP / Cr Bank.
3. Expense Summary and P&L reflect the cost in the current period.

---

## 12. Current Limitations

- **Not yet included:** POS, CRM, HR, Payroll, native Mobile App, deep Automation, AI Assistant, advanced predictive analytics.
- **Deferred UX items (v1.5.1):** recent-selection sort on pickers, per-user filter memory, compact mobile toolbar, batch print/export queue, auto-email statements.
- **Operational (non-code):** HIBP leaked-password protection, custom email sender domain, external error-tracking channel, DR runbook rehearsal, backup RPO confirmation.
- **Manufacturing:** Only light manufacturing via inventory + trade; no full BOM/MRP module.
- **E-commerce / Marketplace connectors:** Not shipped.

---

## 13. Production Status

- **Production ready & certified:** Core Platform, Accounting, Financial Reporting, Enterprise Navigation & UX, all Business Operations modules, Master Data, Security model.
- **Operationally validated:** Business Pilot v1.3.0, Real Production Usage Review v1.5.1.
- **Requires operational setup (not code):** custom domain + email sender, external error tracking, DR runbook rehearsal, backup retention confirmation, HIBP toggle.

---

## 14. Future Expansion Recommendations

Recommended additive modules (non-invasive, must preserve certified engines):

- **POS** — cashier-facing sales, integrates with Trade + Treasury + Inventory.
- **CRM** — leads, opportunities, activities, integrates with Partners + Sales.
- **HR & Payroll** — employees, contracts, payroll runs, integrates with Accounting and Treasury.
- **Mobile App** — read + light-write for approvals, dashboards, stock counts.
- **AI Assistant** — natural-language querying of reports and insights.
- **Automation** — rules engine for recurring tasks, alerts, and cross-module triggers.
- **SaaS Platform** — multi-tenant onboarding, plan management, usage metering.
- **Advanced Analytics** — predictive KPIs, anomaly detection, cohort/margin analytics.

Sequencing suggestion: v1.6.x UX/perf polish → v1.7.x Automation → v2.0 POS + Mobile → v2.x HR/Payroll, Advanced Analytics, AI Assistant.

---

## 15. Summary

HesabYaar ERP is a certified, production-ready multi-company ERP with a balanced double-entry Accounting Engine at its center, reconciled Financial Reporting on top, and a full set of operational modules (Inventory, Trade, Treasury, Partners, Products, Pricing, Master Data) that post through the same engine. Enterprise navigation, RLS-based multi-tenant security, and role-gated server functions make it safe for real business operation today, while a clear roadmap (POS, CRM, HR/Payroll, Mobile, Automation, AI) exists for future expansion without disturbing the certified core.
