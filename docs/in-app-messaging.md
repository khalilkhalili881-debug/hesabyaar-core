# In-App Messaging (v1.9.4)

The Enterprise Inbox at `/inbox` is the durable home for every notification the
active user is scoped to receive.

## Capabilities

- **Search** — full-text over title and message.
- **Filters** — category, priority, and status (Unread / All / Archived).
- **Pagination** — 20 entries per page with previous/next controls.
- **Attachments** — the notification payload accepts `attachments[]` with
  `{ name, size?, url? }` and renders them inline.
- **Read status** — unread rows are highlighted with a dot and a subtle tint.
- **Per-row actions** — Mark read, Archive / Restore, Delete.
- **Deep links** — clicking the title navigates to the source module and
  auto-marks the row as read.

## Scope

The inbox reads through `useNotifications({ role, companyId, branchId })` so
company, branch, and role isolation are enforced identically to the drawer.

## Ordering

Newest first. Priorities influence tone and icon but never re-order the list —
the timeline stays predictable so users can find items by "when it happened".

## Offline behavior

- The store persists to `localStorage`; the inbox works offline.
- Notifications produced while offline can be staged via `queueOffline(...)`.
  When the browser regains connectivity, the drawer's mounted listener calls
  `flushOfflineQueue()` and the queued entries appear.
