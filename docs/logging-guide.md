# Logging Guide (v1.9.4)

HesabYaar uses a lightweight structured logger for operational visibility.
Logs are stored locally on the device (ring buffer + `localStorage`) and
never transmitted without operator export.

## API

```ts
import { monitoringLogger } from "@/lib/monitoring/logger";

monitoringLogger.info("sync", "Sync started", { queueSize: 12 });
monitoringLogger.warn("backup", "Backup skipped — device offline");
monitoringLogger.error("authentication", "OTP validation failed");
```

## Severities

`debug` · `info` · `warn` · `error` · `critical`

## Categories

`system` · `security` · `accounting` · `reporting` · `sync` · `backup` ·
`offline` · `authentication` · `administration` · `performance` · `network`

## Global capture

`installGlobalErrorCapture()` (invoked once by the Monitoring page)
subscribes to:

- `window.error` → `error/system`
- `window.unhandledrejection` → `error/system`
- `window.online` / `window.offline` → `info|warn/network`

## Ring buffer

- Max 500 entries; oldest are trimmed.
- Persisted to `localStorage` under `hesabyaar.monitoring.logs.v1`.
- `monitoringLogger.subscribe(fn)` receives a fresh snapshot on change.

## Search & export

The Monitoring center supports:

- Free-text search across message + route
- Severity filter
- Category filter
- CSV export of the filtered view

## Guarantees

- No PII beyond what the caller passes as `meta`.
- No network egress — logs are strictly local until the operator exports.
- No changes to certified business logic.
