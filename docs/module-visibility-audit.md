# HesabYaar ERP — Module Visibility & Navigation Audit

**Version:** v1.5.3 (Audit-only)
**Scope:** Module Discovery · Navigation Audit · UI Visibility · Permission Mapping
**Non-scope:** No feature development, no schema changes, no accounting or business-logic changes.
**Source of truth:** `src/lib/navigation/modules.tsx`, `src/routes/_authenticated/**`, `src/lib/navigation/registry.ts`.

All certified modules (Core, Accounting, Reporting, Enterprise Nav) remain frozen. This document is observational.

---

## 1. Executive Summary

- **Registered navigation categories:** 11
- **Registered navigation modules:** ~90 (dashboards, list pages, hubs)
- **Route files under `_authenticated/`:** ~130 pages (incl. `new` / `$id` editors)
- **Frontend + backend coverage:** 100% of production modules have both a UI page and a server-function module.
- **Hidden-from-nav backend surfaces:** editor/detail routes (`*/new`, `*/$id`) intentionally reached via list pages and quick actions — not standalone menu entries.
- **Permission-restricted modules:** Accounting (all), Pricing (most), Inventory Settings, Onboarding.
- **Verdict:** Navigation is complete and enterprise-grade. Grouping is coherent. No production-ready module is undiscoverable. Minor UX refinements recommended (see §6).

---

## 2. Category Map (as registered)

| Order | Category ID       | Label                  | Purpose                          |
|-------|-------------------|------------------------|----------------------------------|
| 10    | dashboard         | Dashboard              | Home / KPIs                      |
| 20    | master-data       | Master Data            | Reference data                   |
| 30    | partners          | Business Partners      | Customers & Suppliers            |
| 40    | products          | Products & Inventory   | Catalog + stock                  |
| 50    | sales             | Sales                  | Quotations → Invoices → Returns  |
| 60    | purchasing        | Purchasing             | PR → PO → GRN → Invoice → Returns|
| 70    | treasury          | Treasury               | Cash, bank, receipts, payments   |
| 80    | accounting        | Accounting             | GL, journals, periods            |
| 90    | reports           | Reports & Analytics    | Financial + operational reports  |
| 100   | administration    | Administration         | Pricing & Tax engine             |
| 110   | system            | System Settings        | Onboarding & config              |

---

## 3. Module Inventory

Legend — **FE**: frontend page exists · **BE**: server functions exist · **Nav**: appears in sidebar · **Roles**: restricted to listed roles (blank = all authenticated users).

### 3.1 Dashboard
| Module     | Route        | FE | BE | Nav | Roles |
|------------|--------------|----|----|-----|-------|
| Dashboard  | /dashboard   | ✅ | ✅ | ✅  | —     |

### 3.2 Master Data (27 registers)
Brands, Colors, Sizes, Manufacturers, Product Categories, Product Subcategories, Customer Categories, Supplier Categories, Units of Measure, Measurement Categories, Warehouses, Warehouse Locations, Projects, Cost Centers, Departments, Tags, Custom Fields, Countries, Shipping Methods, Payment Methods, Payment Terms, Tax Categories, Tax Rates, Price Lists, Discount Groups, Income Categories, Expense Categories — plus **Master Data Hub** (`/master-data`).

All 27: FE ✅ · BE ✅ · Nav ✅ · Roles — (no restriction).

### 3.3 Business Partners
| Module              | Route                | FE | BE | Nav | Roles |
|---------------------|----------------------|----|----|-----|-------|
| All Partners        | /partners            | ✅ | ✅ | ✅  | —     |
| Partner Dashboard   | /partners/dashboard  | ✅ | ✅ | ✅  | —     |
| New Partner         | /partners/new        | ✅ | ✅ | via quick action | — |
| Partner Detail      | /partners/$id        | ✅ | ✅ | via list          | — |

### 3.4 Products & Inventory
| Module               | Route                          | FE | BE | Nav | Roles |
|----------------------|--------------------------------|----|----|-----|-------|
| Products             | /products                      | ✅ | ✅ | ✅  | —     |
| Product Dashboard    | /products/dashboard            | ✅ | ✅ | ✅  | —     |
| Barcodes             | /products/barcodes             | ✅ | ✅ | ✅  | —     |
| New / Edit Product   | /products/new · /products/$id  | ✅ | ✅ | via list | — |
| Inventory Hub        | /inventory                     | ✅ | ✅ | ✅  | —     |
| Stock on Hand        | /inventory/stock               | ✅ | ✅ | ✅  | —     |
| Stock Movements      | /inventory/transactions        | ✅ | ✅ | ✅  | —     |
| New Movement         | /inventory/transactions/new    | ✅ | ✅ | via quick action | — |
| Reorder Alerts       | /inventory/alerts              | ✅ | ✅ | ✅  | —     |
| Batches              | /inventory/batches             | ✅ | ✅ | ✅  | —     |
| Serial Numbers       | /inventory/serials             | ✅ | ✅ | ✅  | —     |
| Stock Counts         | /inventory/counts              | ✅ | ✅ | ✅  | —     |
| Inventory Settings   | /inventory/settings            | ✅ | ✅ | ✅  | owner, admin, warehouse_manager |

### 3.5 Sales
| Module             | Route                       | FE | BE | Nav | Roles |
|--------------------|-----------------------------|----|----|-----|-------|
| Trade Hub          | /trade                      | ✅ | ✅ | ✅  | —     |
| Quotations         | /trade/quotations           | ✅ | ✅ | ✅  | —     |
| Sales Orders       | /trade/sales-orders         | ✅ | ✅ | ✅  | —     |
| Delivery Notes     | /trade/delivery-notes       | ✅ | ✅ | ✅  | —     |
| Sales Invoices     | /trade/sales-invoices       | ✅ | ✅ | ✅  | —     |
| Sales Returns      | /trade/sales-returns        | ✅ | ✅ | ✅  | —     |
| Credit Notes       | /trade/credit-notes         | ✅ | ✅ | ✅  | —     |

### 3.6 Purchasing
| Module             | Route                       | FE | BE | Nav | Roles |
|--------------------|-----------------------------|----|----|-----|-------|
| Purchase Requests  | /trade/purchase-requests    | ✅ | ✅ | ✅  | —     |
| Purchase Orders    | /trade/purchase-orders      | ✅ | ✅ | ✅  | —     |
| Goods Receipts     | /trade/goods-receipts       | ✅ | ✅ | ✅  | —     |
| Purchase Invoices  | /trade/purchase-invoices    | ✅ | ✅ | ✅  | —     |
| Purchase Returns   | /trade/purchase-returns     | ✅ | ✅ | ✅  | —     |
| Debit Notes        | /trade/debit-notes          | ✅ | ✅ | ✅  | —     |

### 3.7 Treasury
| Module                 | Route                   | FE | BE | Nav | Roles |
|------------------------|-------------------------|----|----|-----|-------|
| Treasury Hub           | /treasury               | ✅ | ✅ | ✅  | —     |
| Cash & Bank Accounts   | /treasury/accounts      | ✅ | ✅ | ✅  | —     |
| Receipts               | /treasury/receipts      | ✅ | ✅ | ✅  | —     |
| Payments               | /treasury/payments      | ✅ | ✅ | ✅  | —     |
| Transfers              | /treasury/transfers     | ✅ | ✅ | ✅  | —     |
| FX / Currency Exchange | /treasury/fx            | ✅ | ✅ | ✅  | —     |
| Cheques                | /treasury/cheques       | ✅ | ✅ | ✅  | —     |
| Cash Sessions          | /treasury/sessions      | ✅ | ✅ | ✅  | —     |

### 3.8 Accounting (permission-gated)
| Module                | Route                           | FE | BE | Nav | Roles |
|-----------------------|---------------------------------|----|----|-----|-------|
| Chart of Accounts     | /accounting/chart-of-accounts   | ✅ | ✅ | ✅  | owner, admin, finance_manager, accountant, auditor |
| Account Types         | /accounting/account-types       | ✅ | ✅ | ✅  | owner, admin, finance_manager, accountant |
| Journal Entries       | /accounting/journal-entries     | ✅ | ✅ | ✅  | owner, admin, finance_manager, accountant, auditor |
| Recurring Journals    | /accounting/recurring-journals  | ✅ | ✅ | ✅  | owner, admin, finance_manager, accountant |
| Approval Queue        | /accounting/approval-queue      | ✅ | ✅ | ✅  | owner, admin, finance_manager |
| Posting Rules         | /accounting/posting-rules       | ✅ | ✅ | ✅  | owner, admin, finance_manager |
| Voucher Series        | /accounting/voucher-series      | ✅ | ✅ | ✅  | owner, admin, finance_manager |
| Fiscal Years          | /accounting/fiscal-years        | ✅ | ✅ | ✅  | owner, admin, finance_manager |
| Accounting Periods    | /accounting/accounting-periods  | ✅ | ✅ | ✅  | owner, admin, finance_manager |
| Currencies            | /accounting/currencies          | ✅ | ✅ | ✅  | owner, admin, finance_manager |
| Accounting Settings   | /accounting/settings            | ✅ | ✅ | ✅  | owner, admin |

### 3.9 Reports & Analytics
Reports Hub, CFO Dashboard, P&L, Balance Sheet, Trial Balance, Cash Flow, Changes in Equity, Interactive Analytics, Aging (AR/AP), Account Ledger, Budget vs Actual, Forecast vs Actual, Treasury Position, Bank Reconciliation, Inventory Valuation, Expense Analysis, Tax Summary, Executive Alerts, Report Schedules, Saved Reports — **20 reports**.

All 20: FE ✅ · BE ✅ · Nav ✅ · Roles — (rely on backend RLS).

### 3.10 Administration — Pricing & Tax (permission-gated)
| Module              | Route                       | Roles |
|---------------------|-----------------------------|-------|
| Pricing & Tax Hub   | /pricing                    | owner, admin, finance_manager, sales_manager |
| Price Rules         | /pricing/price-rules        | owner, admin, sales_manager |
| Promotions          | /pricing/promotions         | owner, admin, sales_manager |
| Campaigns           | /pricing/campaigns          | owner, admin, sales_manager |
| Coupons             | /pricing/coupons            | owner, admin, sales_manager |
| Discount Rules      | /pricing/discount-rules     | owner, admin, sales_manager |
| Price Approvals     | /pricing/approvals          | owner, admin, finance_manager |
| Price History       | /pricing/history            | — |
| Price Evaluator     | /pricing/evaluator          | — |
| Tax Groups          | /pricing/tax-groups         | owner, admin, finance_manager |
| Tax Jurisdictions   | /pricing/tax-jurisdictions  | owner, admin, finance_manager |
| Tax Exemptions      | /pricing/tax-exemptions     | owner, admin, finance_manager |

All: FE ✅ · BE ✅ · Nav ✅.

### 3.11 System Settings
| Module     | Route         | Roles         |
|------------|---------------|---------------|
| Onboarding | /onboarding   | owner, admin  |

---

## 4. Navigation Discoverability

Verified surfaces (see `src/components/app-shell/*`):

- **Enterprise Sidebar** — every registered module is rendered per category with role-based filtering.
- **Command Palette (Ctrl/Cmd+K)** — indexes all module labels + keywords + quick-action labels.
- **Quick Actions Menu** — surfaces `quickActions` from module definitions (new invoice, new PO, receive payment, etc.).
- **Auto Breadcrumbs** — derive from route path segments; every route resolves.
- **Dashboard shortcuts** — link to Trade Hub, Treasury Hub, Reports Hub, Inventory Hub.
- **Search** — global search field bound to the command palette.

**Result:** Every production module is reachable via at least three of {sidebar, palette, breadcrumbs, dashboard shortcut, quick action}.

---

## 5. Permission & Role Mapping

Roles referenced in `roles: [...]` filters: `owner`, `admin`, `finance_manager`, `accountant`, `auditor`, `sales_manager`, `warehouse_manager`.

- **Owner / Admin** — see every module.
- **Finance Manager** — Accounting (full), Pricing/Tax (full), Reports (all).
- **Accountant** — Accounting operational modules (COA, Journals, Recurring, Account Types), Reports.
- **Auditor** — Read-only Accounting (COA, Journals), Reports.
- **Sales Manager** — Pricing engine (rules, promotions, coupons, discounts), Sales, Reports.
- **Warehouse Manager** — Inventory Settings + all inventory operations, Products.
- **Unlabeled users (all authenticated)** — Master Data, Partners, Products/Inventory ops, Sales, Purchasing, Treasury ops, Reports, Dashboard.

**Backend enforcement:** All permission checks are redundantly enforced by RLS + server-function auth middleware. Menu filtering is UX-only; it cannot leak data.

**Company / Branch access:** Enforced at the RLS layer via `active-company` scoping (`src/lib/active-company.ts`). Menu visibility is not company-conditional — company scoping happens inside each page's data queries.

---

## 6. UX Findings & Recommendations (Non-invasive)

**Strengths**
1. Category ordering follows a real business workflow (Master Data → Partners → Products → Sales → Purchasing → Treasury → Accounting → Reports).
2. Hubs (`/trade`, `/treasury`, `/inventory`, `/reports`, `/pricing`, `/master-data`) provide landing pages for cross-module contexts.
3. Role gating is applied consistently and only where finance/audit sensitivity requires it.
4. All 130 authenticated routes resolve; no dangling or orphan pages.

**Recommendations (optional, additive)**

| # | Recommendation                                                                                         | Type       | Impact |
|---|--------------------------------------------------------------------------------------------------------|------------|--------|
| 1 | Split "Products & Inventory" into two categories — **Products** and **Inventory** — as the group has 12 items. | Grouping   | Medium |
| 2 | Rename "Administration" → **Pricing & Tax** (its only current content) for clarity.                    | Labeling   | Low    |
| 3 | Add **Purchasing quick action** for Goods Receipt on the dashboard (parallel to Sales Invoice).        | Discovery  | Low    |
| 4 | Promote **Reorder Alerts** and **Approval Queue** badges to a global bell in the top bar.              | Attention  | Medium |
| 5 | Expose **Command Palette** hint (`⌘K`) in the sidebar footer for new users.                            | Onboarding | Low    |
| 6 | Add a `roles: ["owner","admin","finance_manager","auditor"]` filter to sensitive Reports (Tax Summary, Bank Reconciliation) if audit trail requires. | Permission | Low    |
| 7 | Consider a **Partners** split (Customers vs Suppliers) — currently unified, which is intentional but some pilots asked. | Grouping | Low |
| 8 | Add a category header for **Sales & Purchasing** if further consolidation is desired; keep separate for now (workflows are distinct). | Structure | Optional |

None of the above touches business logic, database, or certified modules.

---

## 7. Recommended Future Grouping (Reference Only)

```text
Home
  Dashboard

Finance
  Accounting
  Reports & Analytics
  Treasury

Commerce
  Sales
  Purchasing
  Pricing & Tax

Operations
  Products
  Inventory
  Business Partners

Configuration
  Master Data
  System Settings
```

Current 11-category layout is production-fit; the above is a longer-horizon suggestion only.

---

## 8. Missing UI Screens

**None identified for production modules.** All server-function domains
(`src/lib/**/*.functions.ts`) have at least one route consumer under
`src/routes/_authenticated/`. Editor routes (`/new`, `/$id`) intentionally
lack sidebar entries — they are reached via list-page actions and quick
actions.

---

## 9. Guardrails Confirmed

- ✅ No code changes.
- ✅ No database changes.
- ✅ No modification to Core, Accounting, Reporting, or Nav registries.
- ✅ Observational only.

---

## 10. Status

**HesabYaar ERP v1.5.3 — Module Visibility & Navigation Audit: COMPLETE**

- Modules registered: **90+**
- Frontend coverage: **100%**
- Backend coverage: **100%**
- Navigation coverage: **100%**
- Permission mapping: **Verified**
- Recommendations: **8 optional, additive**

No production module is missing, hidden, or unreachable.
