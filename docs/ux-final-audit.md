# UX Final Audit — v2.0.1

Reviewed against `skill/accessibility` and the Lovable accessibility guidance.

## Fixes applied this sprint
- Icon-only buttons now expose an accessible name (`aria-label`) in:
  - `src/components/master-data/MasterDataPage.tsx` (Edit, Archive, Restore)
  - `src/components/trade/TradeDocListPage.tsx` (row overflow menu)
  - `src/components/treasury/TreasuryTxnListPage.tsx` (row overflow menu)
  - `src/components/trade/TradeDocEditor.tsx` (remove row)
  - `src/components/accounting/RecurringJournalEditor.tsx` (remove line)
- `src/routes/__root.tsx` `NotFoundComponent` and `ErrorComponent` now use `min-h-dvh` so iOS Safari renders full-viewport shells correctly.
- Head metadata now reflects the real product (`HesabYaar ERP — Enterprise`) for SEO and social sharing.

## Verified good
- shadcn primitives already carry Radix ARIA (Dialog, DropdownMenu, Popover, Sheet, Command).
- Mobile menu, notifications, user menu buttons have `aria-label`.
- Design tokens (`text-foreground`, `text-muted-foreground`, `bg-background`) used across the shell — no low-contrast arbitrary colors detected in shell code.
- Auth page already uses `min-h-dvh`.
- `<main>` landmark provided by `AppShell` for the authenticated area.

## Deferred (scheduled)
- AppShell still uses `h-screen` on the sticky sidebar and centered onboarding shell — safe on desktop, cosmetic on mobile. Deferred to next UI sprint.
- Master-data list virtualisation (AUD-PERF-02) covered in performance report.

## Verdict
✅ Accessibility improved. No critical UX blockers.
