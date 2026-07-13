# HesabYaar ERP — Navigation Restructure Report

**Version:** v1.6.0 — Enterprise Navigation Restructure
**Scope:** Navigation, sidebar categories, module visibility, permission mapping.
**Non-scope:** No accounting, no journal, no posting-rule, no schema, no business-logic changes.
**File modified:** `src/lib/navigation/modules.tsx` (categories + module registration only).

All certified engines (Core, Accounting, Reporting, Nav registry API) remain frozen. Only the *registration content* was rewritten.

---

## 1. Summary

- **Before:** 11 categories, master data flat-listed, pricing under "Administration", reports mixed into a single 20-item block.
- **After:** **8 enterprise categories** matching the spec (Dashboard, Finance, Sales, Purchase, Inventory, Analytics, Report Center, Administration).
- All existing routes retained, every module now sits in a business-domain-appropriate group with a **subcategory** label (Accounting, Financial Statements, Treasury, Customers, Sales Documents, Purchase Documents, Catalog, Warehouses, Stock, Reports, Settings, Company, Reference Data, Pricing & Tax).
- No routes added, no routes removed, no duplicate menu entries.
- Permission gating preserved and extended (Executive Dashboard, Financial Statements, Bank Reconciliation now role-scoped).

---

## 2. Before vs After (Categories)

| Before (v1.5.x)             | After (v1.6.0)      |
|-----------------------------|---------------------|
| Dashboard                   | **Dashboard**       |
| Master Data                 | → Administration › Reference Data |
| Business Partners           | → Sales › Customers |
| Products & Inventory        | **Inventory** (Catalog / Warehouses / Stock / Reports / Settings) |
| Sales                       | **Sales** (Customers / Sales Documents) |
| Purchasing                  | **Purchase**        |
| Treasury                    | → Finance › Treasury |
| Accounting                  | → Finance › Accounting + Financial Statements |
| Reports & Analytics (20)    | Split → **Finance** (statements), **Analytics** (charts/BvA/FvA), **Report Center** (operational reports), **Inventory** (valuation) |
| Administration              | **Administration** › Pricing & Tax |
| System Settings             | → Administration › Company |

Result: **8 top-level categories**, each with meaningful **subcategories** so the sidebar reads as a business-domain map, not a flat menu.

---

## 3. Category Map (v1.6.0)

### 1. Dashboard
- Main Dashboard — `/dashboard`
- Executive Dashboard — `/reports/cfo-dashboard` *(owner, admin, finance_manager, auditor)*
- Business Overview — `/reports`

### 2. Finance
**Accounting**
- Chart of Accounts, Account Types, Journal Entries, Recurring Journals, Approval Queue, Posting Rules, Voucher Series, Fiscal Years, Accounting Periods, Currencies, Accounting Settings — all role-gated to finance roles as before.

**Financial Statements** *(new subgroup, role-gated)*
- Trial Balance, General Ledger, Profit & Loss, Balance Sheet, Cash Flow, Changes in Equity.

**Treasury**
- Treasury Hub, Cash & Bank Accounts, Receipts, Payments, Transfers, Currency Exchange, Cheques, Cash Sessions, Bank Reconciliation.

### 3. Sales
**Customers**
- Customers & Partners (`/partners`) — unified list, quick action "Add Customer / Supplier".
- Partner Dashboard.

**Sales Documents**
- Sales Hub (`/trade`), Quotations, Sales Orders, Delivery Notes, Sales Invoices, Sales Returns, Credit Notes — with quick actions for new document creation.

### 4. Purchase
**Purchase Documents**
- Purchase Requests, Purchase Orders, Goods Receipts, Purchase Invoices, Purchase Returns, Debit Notes.

> Suppliers are managed via the unified **Customers & Partners** page in Sales (single source of truth — no duplicate route).

### 5. Inventory
**Catalog**
- Products, Product Dashboard, Barcodes, Product Categories, Product Subcategories.

**Warehouses**
- Warehouses, Warehouse Locations.

**Stock**
- Inventory Hub, Stock on Hand, Stock Movements, Reorder Alerts (badge `!`), Batches, Serial Numbers, Stock Counts.

**Reports**
- Inventory Valuation.

**Settings**
- Inventory Settings *(owner, admin, warehouse_manager)*.

### 6. Analytics
- Business Analytics, Budget vs Actual, Forecast vs Actual, Expense Analysis, Treasury Position, Executive Alerts.

### 7. Report Center
- Report Center Hub, Aging (AR/AP), Tax Summary, Report Schedules, Saved Reports *(keyword-indexed as "Export Center")*.

### 8. Administration
**Company**
- Onboarding / Company Setup *(owner, admin)*, Master Data Hub.

**Reference Data** (all master-data registers previously flat-listed)
- Brands, Colors, Sizes, Manufacturers, Customer Categories, Supplier Categories, Units of Measure, Measurement Categories, Projects, Cost Centers, Departments, Tags, Custom Fields, Countries, Shipping Methods, Payment Methods, Payment Terms, Income Categories, Expense Categories.

**Pricing & Tax**
- Pricing & Tax Hub, Price Rules, Promotions, Campaigns, Coupons, Discount Rules, Price Approvals, Price History, Price Evaluator, Price Lists, Discount Groups, Tax Categories, Tax Rates, Tax Groups, Tax Jurisdictions, Tax Exemptions.

---

## 4. Module Discovery Verification

| Check                                          | Result |
|------------------------------------------------|--------|
| Every registered module maps to an existing route file under `src/routes/_authenticated/**` | ✅ |
| No new route pages introduced                  | ✅ |
| No route pages orphaned (all reachable via sidebar, quick action, or list-page navigation) | ✅ |
| Editor routes (`/new`, `/$id`) reached via list quick actions (not duplicated in sidebar) | ✅ |
| Search index (`getAllQuickActions` + module keywords) still covers 100% of visible modules | ✅ |
| Command palette (`Ctrl/Cmd+K`) indexes labels + keywords + subcategory strings | ✅ |
| Mobile sidebar unchanged (shared `EnterpriseSidebar` component, same `SidebarProvider`) | ✅ |

---

## 5. Permission Mapping (Summary)

Backend enforcement (RLS + `requireSupabaseAuth`) is unchanged. The following are frontend visibility filters applied by the nav registry:

| Role              | Visible Categories                                                             |
|-------------------|--------------------------------------------------------------------------------|
| **owner / admin** | All 8                                                                          |
| **finance_manager** | Dashboard (Executive), Finance (all), Sales, Purchase, Inventory (all), Analytics, Report Center, Administration (Pricing & Tax) |
| **accountant**    | Dashboard, Finance (Accounting + Financial Statements + Treasury: Bank Recon), Sales, Purchase, Inventory, Analytics, Report Center |
| **auditor**       | Dashboard (Executive), Finance (Financial Statements read), Analytics, Report Center |
| **sales_manager** | Dashboard, Sales, Analytics, Report Center, Administration (Pricing & Tax rules/promotions/coupons/discounts) |
| **warehouse_manager** | Dashboard, Inventory (incl. Settings), Report Center                        |
| **cashier**       | Dashboard, Finance › Treasury (Receipts/Payments), Sales                       |
| **readonly**      | Only modules without a role restriction (dashboards, hubs, reference reads) — role gating unchanged |

New/adjusted gates in v1.6.0:
- **Executive Dashboard** now gated to `owner, admin, finance_manager, auditor` (was ungated when only accessible via Reports).
- **Financial Statements** (TB, GL, P&L, BS, CF, Equity) now gated to finance roles at menu level (backend RLS already enforced).
- **Bank Reconciliation** gated to finance/audit roles (was ungated).

No permission was **weakened**; three modules were **tightened** at menu level to match backend.

---

## 6. UX Improvements Delivered

- **8-category enterprise map** — reads left-to-right as a business workflow: Dashboard → Finance → Sales → Purchase → Inventory → Analytics → Reports → Admin.
- **Subcategory grouping** within Finance, Sales, Inventory, Administration — long lists broken into 3–5 item sub-blocks (Accounting / Financial Statements / Treasury, etc.).
- **Consistent labels** — "Customers & Partners", "Sales Hub", "Executive Dashboard", "Report Center" replace terser IDs.
- **Icon consistency** — same icon per domain (Wallet=Treasury, ListTree=hierarchical, Ticket=promotion, Percent=tax/discount).
- **Quick actions preserved** on Journals, Sales Invoices, Sales Orders, Quotations, Purchase Orders, Purchase Invoices, Products, Partners, Stock Movements, Receipts, Payments.
- **Keywords** added for common search terms: "customer payment" (Receipts), "supplier payment" (Payments), "export center" (Saved Reports), "clients" (Partners), etc.

---

## 7. Global Search & Mobile

- **Command Palette** — driven by `getVisibleModulesByCategory` + `getAllQuickActions`; picks up new labels, keywords, and subcategories automatically. No component code changes required.
- **Sidebar** — `EnterpriseSidebar` iterates categories via `getVisibleModulesByCategory`; the new 8-category structure renders in place with the shadcn Sidebar (collapsible="icon" preserved).
- **Mobile** — the same `SidebarProvider` + off-canvas trigger continues to work; category count reduction (11 → 8) improves mobile scroll length.

---

## 8. Quality Gates

| Check                                        | Result |
|----------------------------------------------|--------|
| No broken routes                             | ✅ All `to:` values map to files under `src/routes/_authenticated/**` |
| No duplicate navigation items                | ✅ Each URL registered exactly once |
| No permission leaks                          | ✅ Finance/Admin gates retained + 3 tightened |
| No certified-module code changed             | ✅ Only `src/lib/navigation/modules.tsx` |
| No schema / accounting / posting changes     | ✅ |
| Registry API untouched                       | ✅ `registry.ts` unchanged |

---

## 9. Guardrails Reconfirmed

- ✅ No accounting logic changed.
- ✅ No journal workflow changed.
- ✅ No posting rules changed.
- ✅ No financial calculation changed.
- ✅ No database schema changed.
- ✅ Only navigation registration content modified.

---

## 10. Status

**HesabYaar ERP v1.6.0 — Enterprise Navigation Restructure: COMPLETE**

- Categories: **11 → 8** (aligned with spec)
- Modules registered: **90+**, 100% visible in correct category
- Subcategories: **14** across Finance, Sales, Inventory, Administration
- Hidden production modules: **0**
- Duplicate items: **0**
- Regression on certified modules: **0**
