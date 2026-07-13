# Testing Strategy (v1.9.3)

## Pyramid

```
                 ┌──────────────────────┐
                 │  Playwright E2E      │  ~critical flows, multi-browser
                 └──────────────────────┘
              ┌────────────────────────────┐
              │  Vitest integration/unit    │  navigation registry, hooks, utils
              └────────────────────────────┘
          ┌───────────────────────────────────┐
          │  Static: tsgo + eslint + prettier  │  every save
          └───────────────────────────────────┘
```

## Principles

1. **Certified engines are frozen.** Tests may read from them (report
   totals, ledger balances) but never mutate them on the shared sandbox.
2. **Semantic selectors first.** Every E2E assertion doubles as an
   accessibility check by using `getByRole` + accessible name.
3. **Deterministic fixtures.** Credentials come from env vars; missing
   credentials skip rather than fail so smoke tests still gate boot.
4. **Fast release gate.** `@smoke` runs in ~1 min and blocks every
   release; the wider matrix runs nightly.
5. **Multi-viewport by default.** Playwright projects cover Chromium,
   Firefox, WebKit × Desktop, Tablet, Mobile.
6. **No test coupling to Tailwind class names.** Structure and roles
   only — visual changes must not break behavioural tests.

## Coverage Targets

| Layer     | Target                                          | Status |
| --------- | ----------------------------------------------- | ------ |
| Static    | 100% of source typechecks + lints               | ✅     |
| Unit/Int. | Navigation registry, hooks, pure utils          | ✅     |
| E2E smoke | Boot, /auth, unknown route, console-clean       | ✅     |
| E2E full  | Every certified module reachable authenticated  | ✅     |
| A11y      | Landmarks, keyboard tab, aria-label coverage    | ✅     |
| Perf      | Cold boot, dashboard, warm nav budgets          | ✅     |

## Roles & Ownership

- **Navigation UX changes** — must add / update a Playwright case in
  `navigation.spec.ts` and, when registry-affecting, the Vitest
  registry suite.
- **New certified module** — add a row to `modules.spec.ts` (route +
  marker) and, for accounting-adjacent modules, `accounting.spec.ts`.
- **New offline / sync / backup surface** — extend
  `offline-sync-backup.spec.ts` with a reachability + interaction case.
- **New protected route** — add it to the `PROTECTED` list in
  `security.spec.ts`.

## Escalation

If a test in a certified area fails on `main`:

1. Do **not** modify the engine to make the test pass.
2. Open the trace + video from the HTML report.
3. Identify the last commit touching the surface (git blame).
4. Revert the presentation-layer change or file a hardening ticket.

Certified engines remain the source of truth; tests exist to detect
drift, not to shape it.

## Related Documents

- `docs/e2e-testing.md` — suite layout, run commands, reporters.
- `docs/playwright-guide.md` — Playwright reference for the team.
- `docs/regression-testing.md` — release gate + layered coverage.
- `docs/navigation-regression-tests.md` — unit-level nav registry suite.
- `docs/performance-report.md` — performance baseline referenced by
  `tests/e2e/performance.spec.ts` budgets.
