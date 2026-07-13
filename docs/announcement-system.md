# Announcement System (v1.9.4)

Owner and System Administrator can publish org-wide announcements from
`/administration/notifications` → **Announcements**.

## Fields

- **Title** — required.
- **Message** — required, plain text.
- **Priority** — `critical | high | medium | low`.
- **Audience roles** — empty means everyone within scope.
- **Scope** — active company + branch, or all companies.
- **Start / End** — schedule window. End is optional (open-ended).

## Delivery

Publishing does two things:

1. Persists the announcement to the local announcement store.
2. Fanning-out: pushes a matching notification with `category: 'announcement'`
   so the bell counter, drawer, and inbox update immediately for every eligible
   viewer.

## Banner

`<AnnouncementBanner />` is mounted above every authenticated main region.
It filters announcements by:

- Company / branch match against the active workspace.
- Audience roles (owner/admin bypass the audience filter).
- Active window (`startAt ≤ now ≤ endAt || endAt == null`).
- Local dismissal — dismissed IDs are stored in `hy.notif.announcements.dismissed`.

The banner shows the highest-priority active announcement and a "+N more" hint
when several are live.

## Retirement

Owner / admin can retire an announcement from the composer's list. Retirement
removes it from the local store immediately.

## Audit

Publishing records an `announced` entry in the notification audit trail so
compliance owners can inspect who broadcast what and when.
