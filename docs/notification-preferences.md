# Notification Preferences (v1.9.4)

User-scoped preferences persist to `localStorage` (`hy.notif.prefs.v1`) and
never leave the device.

## Channels

| Channel            | Status          | Notes                                                      |
| ------------------ | --------------- | ---------------------------------------------------------- |
| In-app             | Always on       | Bell, drawer, inbox.                                       |
| Desktop            | Available       | Requires browser Notification permission.                  |
| Email              | Future-ready    | Toggle wired; provider integration lands with SMTP setup.  |
| SMS                | Future-ready    | Will bind to the OTP SMS provider once configured.         |
| Push               | Future-ready    | Web-push channel for the enterprise mobile companion apps. |

Toggling Desktop calls `ensureDesktopPermission()`. If the browser denies the
prompt the toggle stays off and the user sees a toast.

## Muted categories

Muted categories are suppressed from the bell counter, drawer, and inbox. The
notification store still records them, and the audit trail still lists their
delivery — muting affects presentation only.

## Reset

**Reset to defaults** restores the shipped defaults (`DEFAULT_PREFERENCES`):
no muted categories, in-app on, all other channels off.

## API

- `loadPreferences(): NotifPreferences`
- `savePreferences(next: NotifPreferences): void`
- `toggleMuted(category: NotifCategory): void`
- `ensureDesktopPermission(): Promise<boolean>`

## Storage keys

- `hy.notif.prefs.v1` — preferences.
- `hy.notif.store.v1` — notifications.
- `hy.notif.offlineQueue.v1` — offline-staged notifications.
- `hy.notif.announcements.v1` — announcements.
- `hy.notif.announcements.dismissed` — locally dismissed announcement IDs.
- `hy.notif.audit.v1` — audit ring buffer (max 500 entries).
- `hy.notif.seeded.v1` — first-run seed marker.
