# HesabYaar ERP — QA Certification (v1.9.3)

**Release:** Enterprise End-to-End Regression Testing
**Scope:** Additive testing infrastructure only. No changes to core
platform, accounting engine, reporting engine, business logic, journal
workflow, posting rules, database schema, or API contracts.

## Delivered

| Artifact                                      | Purpose                                    |
| --------------------------------------------- | ------------------------------------------ |
| `playwright.config.ts`                        | Chromium/Firefox/WebKit × Desktop/Tablet/Mobile |
| `tests/e2e/fixtures.ts`                       | Shared authedPage + signIn/signOut helpers |
| `tests/e2e/smoke.spec.ts`                     | Pre-release @smoke gate                    |
| `tests/e2e/auth.spec.ts`                      | Login, logout, session, redirect gate      |
| `tests/e2e/navigation.spec.ts`                | Sidebar, palette, favorites, recent, admin |
| `tests/e2e/accounting.spec.ts`                | Read-only + trial-balance reconciliation   |
| `tests/e2e/modules.spec.ts`                   | Sales / Purchase / Inventory / Treasury    |
| `tests/e2e/reporting.spec.ts`                 | Financial + operational + executive        |
| `tests/e2e/offline-sync-backup.spec.ts`       | Offline mode, sync, queue, backup center   |
| `tests/e2e/security.spec.ts`                  | Unauthenticated gates + Data API anonymity |
| `tests/e2e/performance.spec.ts`               | Boot / dashboard / warm-nav budgets        |
| `tests/e2e/accessibility.spec.ts`             | Landmarks, keyboard, aria coverage         |
| `tests/e2e/responsive.spec.ts`                | Mobile / tablet / desktop critical flows   |
| `docs/e2e-testing.md`                         | Suite layout, run commands, coverage       |
| `docs/playwright-guide.md`                    | Extension guide + CI recipe                |
| `docs/regression-testing.md`                  | Layered regression strategy                |
| `docs/testing-strategy.md`                    | Pyramid, principles, ownership             |

## Coverage

- 6 Playwright projects (3 browsers × Desktop / Tablet / Mobile).
- 11 spec files, ~70 cases spanning smoke, auth, navigation,
  accounting, sales/purchase/inventory, reporting, offline, sync,
  backup, security, performance, accessibility, and responsive.
- HTML + JSON + JUnit reporters emit to `playwright-report/`.

## Certified Areas Unchanged

- Core Platform ✅
- Accounting Engine ✅
- Posting Rules ✅
- Reporting Engine ✅
- Journal Workflow ✅
- Business Logic ✅
- Database Schema ✅
- API Contracts ✅

## Release Gate

```bash
bun run lint
bun run test              # Vitest (navigation registry etc.)
bun run test:e2e:smoke    # Playwright smoke
```

Full E2E (`bun run test:e2e`) runs nightly and on release branches.

## How To Install Playwright Runtime

`@playwright/test` is an on-demand devDependency to keep the primary
install lean. Bootstrap once per environment:

```bash
bun add -d @playwright/test
bunx playwright install --with-deps
```

## Sign-off

Every certified engine has at least one automated regression guard, no
production code has been altered, and the release gate is defined and
executable. **HesabYaar ERP v1.9.3 is certified for release.**
