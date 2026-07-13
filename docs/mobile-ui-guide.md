# Mobile UI Guide — v1.9.3

HesabYaar ERP must remain fully usable on phones and tablets. This guide captures the mobile rules enforced by the standardized primitives.

## Layout

- Use `PageContainer` — it caps width and applies responsive gutters automatically.
- Multi-item header rows: use the pattern in `PageHeader` — `grid grid-cols-[minmax(0,1fr)_auto]` on mobile, promoted to `flex` at `sm:`. Every text container gets `min-w-0`; every fixed-size widget gets `shrink-0`.
- Prefer `h-dvh` over `h-screen` for full-height mobile shells.

## Navigation

- Sidebar collapses to an icon rail; the primary `SidebarTrigger` lives in the app header so it is always reachable.
- Command palette (`Ctrl/Cmd + K`) is the fastest cross-module jump on mobile web.
- Bottom-of-screen dialogs are provided by `Drawer` (shadcn / vaul) where a sheet would truncate on narrow viewports.

## Tables

`EnterpriseDataTable` is mobile-safe:
- The table wrapper is `overflow-auto` so wide tables scroll horizontally instead of clipping.
- Sticky header and optional sticky first column keep context in view during scroll.
- Pagination controls stack and remain reachable with 44 px minimum tap targets.

For long-form data on very narrow viewports, prefer a card list rendered by mapping rows to `SectionCard`s instead of forcing a table.

## Forms

- `FormSection` uses `grid-cols-1` on mobile, `md:grid-cols-2` on tablet, and `lg:grid-cols-3` when `columns={3}`.
- Every `FormField` label is bound to its input via `htmlFor`.
- Inline validation messages appear directly under the field.

## Cards

- `StatCard` grids collapse to a single column on mobile.
- KPI numbers use `tabular-nums` so they stay aligned when stacked.

## Dialogs

- `ConfirmDialog` uses `AlertDialog` which is mobile-aware (full width on narrow viewports).
- Do not stack more than two dialogs.

## Dashboard

- Prefer 1 → 2 → 4 column KPI grids based on breakpoints (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`).
- Charts inside `Chart` are responsive by container; wrap them in an `aspect-video` or fixed-height container to avoid layout shift.

## Touch

- Interactive controls: `min-h-11 min-w-11` on primary actions.
- `hover:` states must not be the only affordance; also style `active:` and `focus-visible:`.

## Accessibility on mobile

- Respect `prefers-reduced-motion` — animations use Tailwind utilities that degrade gracefully.
- Colour contrast validated in both light and dark themes.
- All icon-only buttons carry `aria-label`.
