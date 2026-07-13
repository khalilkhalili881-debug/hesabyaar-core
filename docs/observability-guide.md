# Observability Guide (v1.9.4)

The Monitoring center lives at **Administration → Monitoring** and gives
operators a single pane of glass for the enterprise runtime.

## What you can see

- **Overall Health** — combined verdict across engines and alerts
- **Open Alerts** — severity-tagged issues that need action
- **Pending Sync / Failed Sync / Conflicts** — offline engine state
- **Memory / Storage** — browser resource usage
- **System Health checks** — per-subsystem probe results
- **Performance metrics** — startup, DOM ready, FCP, memory, storage
- **Structured logs** — searchable, filterable, exportable

## Recommended cadence

| Frequency  | Task                                            |
| ---------- | ----------------------------------------------- |
| Every login| Skim alert center                               |
| Daily      | Verify no critical alerts, run diagnostics once |
| Weekly     | Export logs for archival, review performance trend |
| Monthly    | Verify backup + license health                  |

## Export formats

Logs and health reports are exported as CSV directly from the browser. No
data leaves the device without operator action.
