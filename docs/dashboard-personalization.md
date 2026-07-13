# Dashboard Personalization — HesabYaar ERP v1.9.2

Additive personalization on the main dashboard. All original executive,
accountant, manager and viewer sections remain untouched.

## Rendered Sections (in order)

1. **Greeting header** — company + role
2. **Quick actions bar** — role-scoped shortcut buttons
3. **Personalization panel** (new, v1.9.2)
   - Favorites tile
   - Recent tile (last 10 pages)
   - Most Used tile (top 6 by frequency)
4. Role-specific KPI sections (Executive / Accountant / Manager / Viewer)
5. Alerts section
6. Legacy shortcuts section

## Component

`src/components/app-shell/PersonalizationPanel.tsx` renders three
side-by-side Cards on `md+` and stacks on mobile.

- **Favorites**: pinned modules; hover reveals an unpin `X`; empty state
  guides users to the sidebar star toggle.
- **Recent**: last 10 modules visited; "Clear" resets `hy_recent`.
- **Most Used**: top 6 modules by frequency with visit counters;
  "Reset" wipes `hy_usage`.

Each row is a real `<Link>` (TanStack Router `to`) for proper preload,
cmd-click, and accessibility.

## Custom Widgets — Extension Points

The panel is intentionally slim and additive. To add a new custom widget
in the future without modifying certified sections:

1. Add a component under `src/components/app-shell/` or `src/components/dashboard/`.
2. Render it in `Dashboard()` above or below `PersonalizationPanel`.
3. Read from `user-prefs.ts` hooks if the widget needs persistence.

## No Backend Coupling

Personalization values live only in the browser's `localStorage`. This
guarantees:

- Zero database migrations
- Zero API contract changes
- Zero RLS policy changes
- Zero regression risk to certified accounting, reporting, or posting logic

## Reset Semantics

| Action                | Effect                                     |
| --------------------- | ------------------------------------------ |
| "Clear" on Recent     | Wipes `hy_recent`                          |
| "Reset" on Most Used  | Wipes `hy_usage`                           |
| Unpin (X on Favorites)| Removes one entry from `hy_favorites`      |
| Browser clear         | Resets all personalization to defaults     |
