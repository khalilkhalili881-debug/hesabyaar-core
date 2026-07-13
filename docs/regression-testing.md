# Regression Testing (v1.9.3)

Layered regression strategy that protects certified HesabYaar
functionality across releases.

## Layer 1 — Static (typecheck + lint)

- `tsgo --noEmit` on every change (managed by the build pipeline).
- `bun run lint` for ESLint hygiene.

## Layer 2 — Unit / Contract (Vitest)

- `bun run test` — full Vitest run.
- `bun run test:nav` — navigation registry regression suite (29 tests,
  see `docs/navigation-regression-tests.md`).
- Add new Vitest suites next to the module they cover
  (`*.test.ts` co-located).

## Layer 3 — End-to-End (Playwright)

- `bun run test:e2e:smoke` — release gate, ~1 minute.
- `bun run test:e2e` — full multi-browser × multi-viewport matrix.
- Suites listed in `docs/e2e-testing.md`.

## Certified Regression Areas

Every certified surface has at least one automated guard:

| Area                | Guard                                                          |
| ------------------- | -------------------------------------------------------------- |
| Navigation registry | `src/lib/navigation/__tests__/navigation-registry.test.ts`     |
| Authentication      | `tests/e2e/auth.spec.ts`, `tests/e2e/security.spec.ts`         |
| Accounting engine   | `tests/e2e/accounting.spec.ts` (read-only + trial balance)     |
| Reporting engine    | `tests/e2e/reporting.spec.ts`                                  |
| Sales / Purch / Inv | `tests/e2e/modules.spec.ts`                                    |
| Offline / Sync      | `tests/e2e/offline-sync-backup.spec.ts`                        |
| Backup & Recovery   | `tests/e2e/offline-sync-backup.spec.ts`                        |
| Accessibility       | `tests/e2e/accessibility.spec.ts`                              |
| Performance budgets | `tests/e2e/performance.spec.ts`                                |
| Responsive          | `tests/e2e/responsive.spec.ts`                                 |

## Release Gate

Before every release:

1. `bun run lint`
2. `bun run test`
3. `bun run test:e2e:smoke`
4. Manual sign-off on the executive dashboard + Trial Balance parity.

Full E2E (`test:e2e`) runs on the release branch or nightly CI and must
pass before publishing.

## Seeded QA Environment (recommended)

Full-lifecycle scenarios (create JE → post → reconcile → close period)
should run against a dedicated seeded QA project, not the developer
sandbox. Keep the seed script under `scripts/seed-qa.ts` (out of scope
for this release) and set:

```
HY_E2E_BASE_URL=https://qa--<project>.lovable.app
HY_E2E_USER=…
HY_E2E_PASS=…
HY_SUPABASE_URL=https://<project>.supabase.co
```

## Failure Triage

1. Open the HTML report (`bun run test:e2e:report`).
2. Inspect the trace of the first failure (`trace: on-first-retry`).
3. Reproduce interactively with `--ui`.
4. If the failure is UI-only, file under Navigation UX; if it touches
   posting / reports, escalate — certified engines must remain frozen.

## What This Suite Does Not Do

- It does not mutate accounting state on the developer sandbox.
- It does not synthesise financial transactions for offline queue tests.
- It does not perform load / soak testing — see the performance report
  for the current baseline.
