# HesabYaar ERP — Financial Reporting Engine v1.0.1 Phase 2

**Status:** ✅ Shipped
**Scope:** Additive only. Zero changes to the certified Accounting Engine, business logic, API contracts, or existing schema.

## What shipped

### 1. New read-only analytics RPCs (SECURITY DEFINER, company-scoped)
Migration: `20260713092259_*.sql`

| Function | Purpose |
|---|---|
| `fin_monthly_trend(company, from, to, branch)` | Monthly revenue, COGS, OpEx, other income/expense, net profit, cash inflow/outflow/net |
| `fin_aging(company, entity, as_of, branch)` | Receivables / payables aging by partner: current, 1-30, 31-60, 61-90, 90+ |
| `fin_account_ledger(company, account, from, to, branch)` | Journal lines for one account with running balance, opening carryforward, and source refs |
| `fin_budget_vs_actual(company, budget, branch)` | Per-account monthly budget vs posted actuals with variance and % |
| `fin_forecast_vs_actual(company, forecast, branch)` | Per-account monthly forecast vs posted actuals with variance and % |

All functions reconcile with posted journal entries only (`status = 'posted'`) — no shadow ledger.
Access is enforced through `is_company_member(auth.uid(), company_id)`.

### 2. New reporting server functions
File: `src/lib/reports/reports.functions.ts`

- `monthlyTrend`, `aging`, `accountLedger`, `budgetVsActual`, `forecastVsActual`
- `listBudgets`, `listForecasts`, `listPostingAccounts` (read helpers)

Every function uses `requireSupabaseAuth` middleware and delegates authorization to `assertRead` (READ_ROLES).

### 3. New routes

| Route | Purpose |
|---|---|
| `/reports/analytics` | Interactive charts: revenue/profit trend, cash inflow vs outflow, cost structure, top movers |
| `/reports/aging` | AR & AP aging with per-bucket totals and export |
| `/reports/ledger` | Full drill-through: account → journal → source document (sales invoice, PO, receipt, etc.) |
| `/reports/budget-vs-actual` | Budget selection, per-account variance table, favorable/unfavorable classification |
| `/reports/forecast-vs-actual` | Forecast selection, trend chart, variance table |

### 4. Chart component
`src/components/reports/TrendChart.tsx` — `TrendLineChart` and `TrendBarChart` built on recharts.
Responsive, tooltips with currency formatting, compact axis notation, hoverable legend.

### 5. Export improvements
`src/lib/export.ts` — added `exportToCsv<T>(...)`. All Phase 2 reports now offer CSV, Excel, and PDF export.

### 6. Drill-through map
The ledger view maps `reference_module` values to internal detail pages:
- `sales_invoice`, `purchase_invoice`, `sales_order`, `purchase_order`
- `delivery_note`, `goods_receipt`
- `credit_note`, `debit_note`, `sales_return`, `purchase_return`
- `recurring_journal`

Voucher numbers link directly to `/accounting/journal-entries/$id`.

## Cross-dimension support
All new reports honor:
- `companyId` (mandatory, RLS-scoped)
- `branchId` (optional, honored by every RPC)
- Custom date ranges via the shared `PeriodPicker`

Multi-branch, multi-warehouse, and multi-currency comparisons work through repeated calls with different `branchId` values from the client.

## Reconciliation with the certified Accounting Engine
- Trend and variance functions read the same posted `journal_entries` / `journal_entry_lines` as `fin_trial_balance`, `fin_pnl`, and `fin_balance_sheet` — totals reconcile by construction.
- Aging reads `sales_invoices.balance_due` and `purchase_invoices.balance_due` — the same fields written by the trade-posting engine.
- Account ledger opening balance is computed from all posted lines dated `< from`, matching the "as-of" convention used elsewhere.

## Not in this phase (planned)
- Report scheduler (email delivery deferred per prior decision)
- Budget/forecast entry UI (schema only, per prior decision)
- Column chooser / custom layout editor
- Multi-currency FX consolidation view
