# Enterprise Navigation Status Badges (v1.9.2)

Live status indicators surfaced across the application shell. Presentation
layer only — no business logic or database changes.

## Signal Sources

| Signal              | Source                                            | Refresh |
| ------------------- | ------------------------------------------------- | ------- |
| Online / Offline    | `navigator.onLine` + `useConnectivity`            | event   |
| Pending Sync        | `offlineTxnQueue.list` → `pending_sync/syncing`   | 15s     |
| Failed Sync         | `offlineTxnQueue.list` → `failed`                 | 15s     |
| Conflicts           | `conflictStore.list` → `open`                     | 15s     |
| Backup Status / Due | `backupEngine.list` + `loadBackupPreferences`     | 30s     |
| License Expiry      | `validate()` from `@/lib/license/engine`          | 15s     |
| Notifications       | `alert_events` (existing NotificationCenter)      | 15s     |
| Unread Alerts       | `alert_events` (`status = open`)                  | 30s     |
| Pending Approvals   | `journal_entries` (`status = pending`)            | 30s     |
| Session             | `supabase.auth.getSession()`                      | 60s     |
| Trusted Device      | `listInstallations()`                             | 15s     |

All queries live in `src/lib/status/enterprise-status.ts` behind a single
`useEnterpriseStatus()` hook. React Query caches per company so multiple
consumers share a single request. The hook re-derives the aggregated
snapshot via `useMemo` — no unnecessary re-renders.

## Surfaces

### Header Badge Bar (`StatusBadgeBar`)
Right side of the app header. Compact variant on `< md` viewports keeps only
`critical` / `warning` / online chips visible; full variant appears on `md+`.

### Sidebar (`EnterpriseSidebar`)
Dynamic dot / count is rendered next to specific modules:

| Route                          | Signal(s)                          |
| ------------------------------ | ---------------------------------- |
| `/administration/sync`         | pending + failed sync              |
| `/administration/offline-queue`| pending + failed sync              |
| `/administration/conflicts`    | open conflicts                     |
| `/administration/backup`       | backup health                      |
| `/administration/license`      | license expiry / grace             |
| `/administration/offline`      | offline mode                       |
| `/accounting/approval-queue`   | pending approvals                  |
| `/reports/alerts`              | unread alerts                      |

When the sidebar is collapsed, a colored dot appears on the module icon.

### User Menu (`UserMenu`)
Status grid at the top of the account menu: Company, Branch, Online, Session
(minutes remaining), Trusted Device, License, Backup, Sync.

## Visual Tokens

Semantic colors resolved through `toneClasses()`:

- `healthy` — emerald
- `info`    — sky
- `warning` — amber
- `critical`— red
- `inactive`— muted

Both light and dark themes supported. Tooltips explain each badge in short
prose; clicking a badge navigates to its related enterprise page.

## Accessibility

- Every chip has an `aria-label` describing state + count.
- Dots are `aria-hidden`; the surrounding chip carries the label.
- Tooltip opens on focus (Radix) — keyboard users see the same explanation.
- Container carries `role="status"` so assistive tech can announce updates.

## Performance

- Single hook, single React Query cache per signal — no per-badge fetch.
- Polling intervals: 15s (hot), 30s (warm), 60s (cold).
- Backup / conflict lists are already cached by `offlineStorage`.
- Cross-component consumers share query results; badges are `useMemo`'d.

## QA Checklist

- Counts match dedicated pages (Sync Center, Backup, Conflicts, Approvals).
- Toggling network (DevTools → Offline) flips the online chip within one
  event loop.
- Adding an offline transaction increments Pending Sync on the next 15s
  refresh (or when the sync route is opened).
- Sidebar dots render for collapsed and expanded layouts.
- Layout does not shift when badges appear (chips are absolutely fixed to
  the header right-align cluster).
- All chips remain visible in RTL and both theme modes.

## Files

- `src/lib/status/enterprise-status.ts` — aggregator hook + tone helpers
- `src/components/app-shell/StatusBadgeBar.tsx` — header chip row
- `src/components/app-shell/AppShell.tsx` — mounts the bar
- `src/components/app-shell/EnterpriseSidebar.tsx` — per-module dots / counts
- `src/components/app-shell/UserMenu.tsx` — status grid
