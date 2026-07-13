# HesabYaar ERP — Monitoring Architecture (v1.9.4)

The Enterprise Monitoring & Observability layer is **strictly additive**. It
never mutates certified business data (Core Platform, Accounting, Reporting,
Posting Rules, Journal Workflow, Business Logic, Database Schema, API
Contracts). Every signal is derived from existing state or from browser APIs.

## Layers

| Layer            | Module                                    | Purpose                                          |
| ---------------- | ----------------------------------------- | ------------------------------------------------ |
| Status aggregator| `src/lib/status/enterprise-status.ts`     | Live snapshot of connectivity, sync, backup, license, session |
| Alert derivation | `src/lib/monitoring/alerts.ts`            | Normalizes status snapshot into severity-tagged alerts |
| Structured logs  | `src/lib/monitoring/logger.ts`            | Ring buffer with local persistence + global error capture |
| Performance      | `src/lib/monitoring/performance.ts`       | Samples `performance.getEntriesByType`, memory, storage estimate |
| Self health      | `src/lib/monitoring/health.ts`            | On-demand connectivity / engine probes           |
| UI               | `src/routes/_authenticated/administration/monitoring.tsx` | Dashboard, alert center, logs, diagnostics |

## Data flow

```
+---------------------------+       +-------------------------+
| Existing certified stores | --->  | useEnterpriseStatus()   |
| (offline, sync, backup,   |       +-----------+-------------+
|  license, session)        |                   |
+---------------------------+                   v
                                       +-------------------+
                                       | deriveAlerts()    |
                                       +-------------------+
                                                 |
window errors + rejections -----> monitoringLogger (ring buffer + LS)
performance.* + storage.estimate -----> samplePerformance()
navigation + supabase probe -----> runHealthChecks()

                        ─────► Monitoring Dashboard
```

## Guarantees

- **Additive**: no schema, no migration, no writes to certified tables.
- **Read-only probes**: all Supabase calls use `HEAD` counts.
- **Bounded memory**: logs capped at 500 entries + persisted via localStorage.
- **Zero regression**: monitoring imports are lazy-loaded via the route bundle.

## Extension points

- New alert rules: extend `deriveAlerts()` in `src/lib/monitoring/alerts.ts`.
- New log categories: add to `LogCategory` union in `logger.ts`.
- New health checks: append to `runHealthChecks()` — always time-boxed.
