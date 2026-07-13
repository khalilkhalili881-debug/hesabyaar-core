# System Health (v1.9.4)

The System Health section runs on-demand probes against every subsystem.
Each probe is time-boxed and read-only.

| Check                 | Signal                                              |
| --------------------- | --------------------------------------------------- |
| Navigation Registry   | Count of categories + modules                       |
| Database Connectivity | Supabase `HEAD` count on `companies` (< 2000 ms)    |
| Authentication        | `supabase.auth.getSession()` returns a session      |
| Offline Engine        | `offlineTxnQueue.list()` responds                   |
| Sync Engine           | `navigator.onLine`                                  |
| Backup Engine         | `backupEngine.list()` responds                      |
| File Storage          | `listFiles()` responds                              |
| License Engine        | `validate()` status                                 |

## Verdicts

- **Pass** — subsystem reachable within thresholds.
- **Warn** — reachable but degraded (slow DB, offline, license grace).
- **Fail** — probe threw or subsystem unreachable.
- **Skipped** — not configured on this device (e.g. no license installed).

The overall verdict is the worst status across all probes.
