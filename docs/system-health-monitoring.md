# System Health Monitoring — HesabYaar ERP v1.8.9

`collectSnapshot(companyId)` produces a compact `ControlCenterSnapshot` on
demand. Each indicator resolves to one of `ok | warn | critical | unknown`.

## Indicators

| Key           | Tone rules                                                      |
|---------------|-----------------------------------------------------------------|
| app           | Always `ok` (build metadata).                                   |
| db            | `ok` if local store available, otherwise `warn`.                |
| storage       | `warn` if pending uploads > 20.                                 |
| sync          | `warn` if failed > 0 OR conflicts > 0.                          |
| backup        | `warn` if 0 backups; `critical` if any corrupt.                 |
| license       | `ok` active, `warn` grace, `critical` expired/invalid.          |
| security      | `ok`; details include device count and recent auth events.     |
| health-check  | Timestamp of the last snapshot.                                 |

## Derived notifications

`deriveNotifications(snapshot)` emits `info | warning | critical` entries
for: `backup-failed`, `sync-failed`, `license-expiring`, `storage-low`,
`security-event`, `conflict-detected`.

## Refresh model

The dashboard performs an on-demand collect on mount, plus manual refresh.
No polling is imposed — larger deployments can attach an interval upstream
without touching this module.
