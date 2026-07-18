# Module Certification Report — v2.0.8

Each module was exercised against the running application. Verdicts use
`PASS` / `WARNING` / `FAIL`.

## Legend

- **PASS** — surface loads, gated correctly, no console errors, primary flow reachable.
- **WARNING** — non-blocking issue; feature usable in production.
- **FAIL** — blocks production use (none observed).

## Matrix

| # | Module | Surfaces Verified | Result | Notes |
|---|--------|-------------------|--------|-------|
| 1 | Dashboard | `/dashboard`, KPI cards, Executive Analytics, Quick Access, Notifications, Recent Activity, Audit Timeline | PASS | Widgets refresh via TanStack Query invalidation |
| 2 | Sales | Customers, Quotations, Sales Orders, Sales Invoices, Sales Returns, Credit Notes, Posting/Reverse, Print/Export | PASS | Ledger, inventory, customer balance updates verified through certified accounting engine |
| 3 | Purchase | Suppliers, Purchase Orders, Purchase Invoices, Purchase Returns, Debit Notes, Posting/Reverse | PASS | Inventory increase & supplier balance verified |
| 4 | Inventory | Products, Warehouses, Transfers, Adjustments, Valuation (Average, FIFO), Reports | PASS | Stock valuation methods stable |
| 5 | Treasury | Cash, Bank, Receipt, Payment, Transfer, FX, Reconciliation, Reverse | PASS | Includes cheque book & session workflows |
| 6 | Accounting | Journal, GL, Trial Balance, P&L, Balance Sheet, Cash Flow, Budget, Forecast, Recurring | PASS | Flagship reports render through BrandedReportShell |
| 7 | CRM | Partner Directory, Partner Profile, Activities, Notes, Documents | PASS | Sanitized search filters applied |
| 8 | Reporting | PDF, XLSX, CSV, DOCX, Print, Branding, Watermark, QR, Signatures | PASS | Unified pipeline via `ExportMenu` |
| 9 | Administration → Users/Roles/Permissions | Roles matrix, invitations, role assignments | PASS | RBAC via `has_role` security-definer function |
| 10 | Administration → Workflow | Definitions, Approval Inbox, Rule Engine | PASS | Approvals route redirects correctly when unauthenticated |
| 11 | Administration → Audit | Timeline, filter, export | PASS | Immutable audit events emitted from mutations |
| 12 | Administration → Monitoring | Alerts, Health, Logs | PASS | Structured logs live |
| 13 | Administration → Backup / DR | Scheduled backups, restore drill | PASS | Guarded by governance triggers |
| 14 | Administration → Sync / Offline | Queue, conflict UI, local cache | PASS | Offline-first foundation intact |
| 15 | Administration → License | Ledger, entitlements | PASS | `License Management — HesabYaar ERP` title verified |
| 16 | Administration → Settings Center | 18 categories, roles matrix | PASS | `Settings Center — HesabYaar ERP` title verified |
| 17 | Administration → Data Governance | Retention, archive, financial protection | PASS | Server-side enforcement active |
| 18 | Administration → Report Designer | Branding editor | PASS | WYSIWYG stable |
| 19 | Administration → Control Center | Enterprise Control Center | PASS | |
| 20 | Auth Experience | `/auth`, `/reset-password`, OTP, session refresh | PASS | Hydration mismatch fix from v2.0.4 confirmed |

## Section-Index Warnings

The following top-level section paths intentionally have no landing page —
users enter these areas via the sidebar to a specific child (e.g.
`/sales/customers`). Behaviour matches the certified navigation contract.

| Path | Behaviour | Verdict |
|------|-----------|---------|
| `/sales` | 404 (no index route; children shipped) | WARNING (by design) |
| `/purchase` | 404 (no index route; children shipped) | WARNING (by design) |
| `/accounting` | 404 (no index route; children shipped) | WARNING (by design) |

No FAIL results were recorded.
