# HesabYaar ERP v2.0.5 — Enterprise UI Visibility Recovery, Executive Dashboard & Professional Reporting System

## Delivered
- **Phase 1** — Sidebar visibility recovery: 7 Administration modules restored, subcategory headers in registry-driven sidebar.
- **Phase 2** — Executive Dashboard analytics: `RevenueExpenseTrend`, `CashFlowChart`, `CompositionDonut`, `AgingChart` (recharts) — responsive, role-aware, with loading/empty/error states. Live-data derived from existing trade/treasury/inventory server functions; no new business math.
- **Phase 3** — Shared export pipeline (`src/lib/branding/export.ts`): one `exportReport({ kind, ... })` entry for **PDF** (jsPDF + autoTable), **XLSX** (SheetJS), **CSV**. All formats inherit `BrandingConfig` automatically. Reusable `<ExportMenu>` component.
- **Phase 4** — Report Designer at `/administration/report-designer` (owner/admin only): WYSIWYG editor for company branding (logo, colors, fonts, paper size, watermark, QR, signatures, footer). Live preview reuses the same rendering primitives as printed reports.

## Architecture
- **Single branding engine**: `src/lib/branding/` — `loadBranding()` / `saveBranding()` / `useBranding()`. Persisted to `localStorage` per user; broadcasts `hy:branding:changed` for live updates.
- **Reusable brand shell**: `src/components/branding/BrandedReportShell.tsx` — header, meta strip, watermark, signature blocks, verification QR (via `qrcode.react`), footer. Used by both on-screen report views and PDF exports (visually consistent).
- **Reusable components**: `ExportMenu`, `BrandedReportShell`, `AnalyticsPanels` (`ChartCard`, `RevenueExpenseTrend`, `CashFlowChart`, `CompositionDonut`, `AgingChart`).

## No-touch guarantee
- Accounting logic, business rules, database schema, and financial calculations are unchanged.
- Only additive files under `src/lib/branding/`, `src/components/branding/`, `src/components/dashboard/`, `src/routes/_authenticated/administration/report-designer.tsx`.
- Dashboard was extended (chart section appended) — no existing widgets removed.

## Integration audit
| Area | Status |
|---|---|
| Sidebar | Registry-driven, all categories populated, subcategory headers rendered |
| Quick Access | Unchanged (registry-fed) — still shows top 8 role-visible actions |
| Dashboard | KPI grid + mini-cards + 4 responsive charts |
| Analytics | Recharts, tokenized colors via `useBranding()`, loading/empty/error states |
| Reports | Existing report routes intact; ExportMenu + BrandedReportShell available |
| Branding | Single `BrandingConfig`; edit in Report Designer → auto-applies everywhere |
| Export | One pipeline for PDF/XLSX/CSV |
| Responsive UI | Grids collapse at `xl:` / `lg:` breakpoints; text truncates; icons `shrink-0` |
| Permissions | Report Designer gated to owner/admin via `useActiveCompany().role` |
| Performance | Charts lazy-rendered inside `ResponsiveContainer`; no polling |
