# Alert Management (v1.9.4)

Alerts are **derived** from the live enterprise status snapshot — the
monitoring layer never invents state. Rules live in
`src/lib/monitoring/alerts.ts`.

## Rule set

| Rule              | Severity  | Trigger                                              |
| ----------------- | --------- | ---------------------------------------------------- |
| Offline           | warning   | `navigator.onLine === false`                         |
| Sync failure      | critical  | Any transaction in `failed` state                    |
| Offline queue     | warning   | Pending sync > 20                                    |
| Conflicts         | warning   | Any open sync conflict                               |
| Backup overdue    | critical  | Backup schedule missed                               |
| Backup due soon   | warning   | Backup due within 24 h                               |
| License expiring  | warning   | Active license with ≤ 14 days remaining              |
| License grace     | warning   | License in grace period                              |
| License expired   | critical  | License expired or invalid                           |
| Business alerts   | info      | Open alerts in the reports center                    |

## Actioning an alert

Each alert links to the exact management surface (sync, conflicts, backup,
license, reports). Clearing the underlying condition removes the alert on
the next refresh cycle (≤ 15 s).

## Adding a new alert

1. Add the derivation branch in `deriveAlerts()`.
2. Provide a stable `id`, `severity`, `title`, `detail`, `category`, and
   optional `href` to the resolution surface.
3. Update this document.

No database schema changes are required — alerts are always ephemeral.
