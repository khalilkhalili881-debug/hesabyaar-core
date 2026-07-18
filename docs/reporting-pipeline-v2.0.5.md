# v2.0.5 — Professional Reporting Pipeline

## Summary
Adds a single, branded pipeline for every printable report in the ERP:

- **`BrandedReportShell`** — on-screen paper frame with company header, footer,
  optional watermark, signature blocks and QR verification (from the Branding
  Engine, per user, per company).
- **`ReportPage`** — thin wrapper combining the toolbar (title + `ExportMenu`)
  above the `BrandedReportShell`. Every report uses this instead of hand-rolling
  its own toolbar and export buttons.
- **Unified export formats** driven by the shared `exportReport` function:
  - `pdf` — jsPDF + autoTable, branded header/footer, watermark, meta strip.
  - `xlsx` — SheetJS, branded header rows and totals.
  - `csv` — native, formatter-aware.
  - `docx` — `docx` package, table with primary-color header and accent-color
    total row, Arial 10pt body, US-Letter portrait.
  - `print` — opens a new window with a print-ready branded HTML page and
    triggers the browser print dialog (also usable as PDF via "Save as PDF").

## Files touched
- `src/lib/branding/index.ts` — `ExportKind` extended to `pdf|xlsx|csv|docx|print`.
- `src/lib/branding/export.ts` — added `exportDocx` and `exportPrint`.
- `src/components/branding/ExportMenu.tsx` — new menu entries for Word and Print.
- `src/components/branding/ReportPage.tsx` — new wrapper.
- `src/routes/_authenticated/reports/pnl.tsx`
- `src/routes/_authenticated/reports/balance-sheet.tsx`
- `src/routes/_authenticated/reports/trial-balance.tsx`
- `src/routes/_authenticated/reports/cash-flow.tsx`
- `src/routes/_authenticated/reports/treasury-position.tsx`

Each of these flagship reports now:
1. Renders inside `<ReportPage>` (branded header, meta strip, footer visible on
   screen and identical in PDF/print).
2. Exposes all five export formats through one button.
3. Builds its `ExportPayload` at export time from the latest query state, so
   filter/period changes are reflected in every downloaded file.

## Reports pending conversion (not touched this turn)
`ledger`, `aging`, `bank-reconciliation`, `budget-vs-actual`, `forecast-vs-actual`,
`equity-changes`, `expense-summary`, `inventory-valuation`, `tax-summary`,
`schedules`, `alerts`, `analytics`, `cfo-dashboard`, `templates`, `reports/index`.

Migration for each is mechanical: import `ReportPage`, delete the local
`exportToExcel/exportToPdf` calls, move the title/toolbar block into
`ReportPage` props, and provide a `buildPayload` function.

## Dashboard personalization (drag & drop)
Not shipped this turn — the existing `PersonalizationPanel` on the dashboard
remains the personalization surface. The `@dnd-kit/*` packages are now
installed to support the drag-and-drop tile grid in a follow-up turn.

## Certification
All type checks pass (`bunx tsgo --noEmit` clean). No changes to certified
business logic — the modifications are limited to presentation, export, and
version registry.
