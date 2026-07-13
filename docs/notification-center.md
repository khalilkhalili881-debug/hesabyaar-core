# Notification Center (v1.9.4)

Enterprise notification layer for HesabYaar ERP. Additive — no changes to
certified server auth, database schema, business logic, or API contracts.

## Surfaces

| Surface              | Location                                | Purpose                                   |
| -------------------- | --------------------------------------- | ----------------------------------------- |
| Notification bell    | Header on every authenticated page      | Unread counter + quick actions            |
| Notification drawer  | Slide-over sheet from the bell          | Live triage: mark read, archive, delete   |
| Announcement banner  | Above every main content region         | Org-wide broadcasts                       |
| Enterprise Inbox     | `/inbox`                                | Full history with search, filters, paging |
| Notification Center  | `/administration/notifications`         | Preferences, announcements, audit         |

## Categories

`system`, `security`, `approval`, `accounting`, `inventory`, `sales`, `purchase`,
`payment`, `backup`, `sync`, `conflict`, `license`, `authentication`,
`monitoring`, `reminder`, `announcement`.

## Priorities

`critical`, `high`, `medium`, `low` — each rendered with a semantic tone and
icon (ShieldAlert / AlertTriangle / Info / CheckCircle2).

## Roles

`owner`, `sysadmin`, `admin`, `manager`, `accountant`, `sales`, `purchase`,
`inventory`, `cashier`, `auditor`. Notifications with `audienceRoles: []`
broadcast to everyone; a non-empty list scopes delivery. Owners, sysadmins and
admins always see every scoped notification.

## Scope isolation

Every notification carries `companyId` and `branchId` (both nullable). The
`useNotifications({ role, companyId, branchId })` hook filters entries that
match the active workspace, and hides muted categories from the user's
preferences.

## Actions

Each notification may attach any of: `Open`, `Approve`, `Reject`, `Retry`,
`Dismiss`, `Mark as read`, `Archive`. Actions with a `to` navigate through
`<Link>`; intent-only actions mutate the store.

## Real-time delivery

- The store is `useSyncExternalStore`-backed: every mutation dispatches
  `hy:notif:changed` and cross-tab updates arrive via the `storage` event.
- Live business alerts from `alert_events` still surface at the top of the
  drawer (query re-runs every 60 seconds while the drawer is open).
- `flushOfflineQueue()` runs automatically when the browser reports `online`,
  turning queued items into delivered notifications.

## Reminders

`category: 'reminder'` covers invoice due dates, supplier payments, customer
collections, license expiry, backup due, sync required, inventory low, and
pending approvals. Reminders may carry actions such as `Open` (deep-link) and
`Dismiss`.
