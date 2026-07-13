# HesabYaar ERP — End-to-End Testing Guide (v1.9.3)

Enterprise E2E regression suite built on Playwright. Purely additive
testing infrastructure — no production code, business logic, database
schema, or API contracts are modified.

## Layout

```
playwright.config.ts              -- Chromium / Firefox / WebKit × Desktop / Tablet / Mobile
tests/e2e/
  fixtures.ts                     -- shared authedPage fixture + signIn/signOut helpers
  smoke.spec.ts                   -- @smoke — pre-release gate
  auth.spec.ts                    -- login, logout, session, permission gates
  navigation.spec.ts              -- sidebar, palette, favorites, recent, admin center
  accounting.spec.ts              -- read-only reachability + trial-balance reconciliation
  modules.spec.ts                 -- Sales / Purchase / Inventory / Treasury reachability
  reporting.spec.ts               -- financial + operational + executive reports
  offline-sync-backup.spec.ts     -- offline mode, sync, queue, conflicts, backup center
  security.spec.ts                -- unauthenticated gates + Data API anonymity checks
  performance.spec.ts             -- boot / dashboard / warm-nav budgets
  accessibility.spec.ts           -- landmarks, keyboard, aria-label coverage, dialog role
  responsive.spec.ts              -- mobile/tablet/desktop critical flows
```

## Running

```bash
bun add -d @playwright/test
bunx playwright install                  # downloads Chromium / Firefox / WebKit

bun run test:e2e                         # full suite, all browsers, all viewports
bun run test:e2e:smoke                   # smoke tag only — release gate
bun run test:e2e:ui                      # interactive Playwright UI
bun run test:e2e:report                  # open the last HTML report
```

The Playwright config auto-starts `bun run dev` on `http://localhost:8080`
and reuses an existing server when available. Set `HY_E2E_NO_SERVER=1` to
target an already-running preview or the published site
(`HY_E2E_BASE_URL=https://…`).

## Credentials

Auth-dependent specs require environment variables:

```bash
export HY_E2E_USER="qa@example.com"
export HY_E2E_PASS="•••"
# optional — enables Data API anonymity check in security.spec.ts
export HY_SUPABASE_URL="https://<project>.supabase.co"
```

Without credentials, auth-dependent tests skip with a clear message; the
smoke suite still runs and covers boot / not-found / console-error paths.

## Reports

Reporters emit into `playwright-report/`:

- `index.html` — full Playwright HTML report (screenshots, traces, video)
- `results.json` — machine-readable outcome per test
- `junit.xml` — CI-friendly JUnit for pipelines

Failed cases retain traces + video (`trace: on-first-retry`,
`video: retain-on-failure`).

## Coverage Matrix

| Area              | Suite                       | Notes                                              |
| ----------------- | --------------------------- | -------------------------------------------------- |
| Boot / Not-found  | smoke.spec.ts               | Runs without credentials                           |
| Authentication    | auth.spec.ts                | Login, logout, session persistence, gate redirect  |
| Navigation UX     | navigation.spec.ts          | Sidebar, palette, favorites, recent, shortcuts     |
| Accounting        | accounting.spec.ts          | Read-only reachability + trial-balance parity      |
| Sales / Purch/Inv | modules.spec.ts             | Route reachability across every certified module   |
| Reporting         | reporting.spec.ts           | Financial + operational + executive dashboards     |
| Offline / Sync    | offline-sync-backup.spec.ts | Simulated network loss, queue, backup center       |
| Security          | security.spec.ts            | Unauthenticated gates, Data API anonymity          |
| Performance       | performance.spec.ts         | Boot / dashboard / warm nav budgets                |
| Accessibility     | accessibility.spec.ts       | Landmarks, keyboard, aria-label coverage           |
| Responsive        | responsive.spec.ts          | Mobile / tablet / desktop critical flows           |

## Certification Boundaries

The suite deliberately reads state without mutating certified engines:

- Accounting: reachability + trial-balance debits==credits parity only.
- Reporting: reachability + presence of KPI/export controls only.
- Offline / Sync / Backup: navigates admin surfaces and simulates network
  events; does not enqueue synthetic financial transactions.

Full-lifecycle scenarios (create → post → reconcile) belong in the seeded
QA environment described in `docs/regression-testing.md`.
