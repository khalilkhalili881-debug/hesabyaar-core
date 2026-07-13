# Navigation Regression Tests — HesabYaar ERP v1.9.2

Automated regression coverage for the Enterprise Navigation Registry.
Runs under Vitest and is executed via `bun run test:nav`.

## Scope

Testing-only, additive. No production code, business logic, database, or
API contract was modified. The suite guarantees that every implemented
module appears **exactly once** across all navigation surfaces and cannot
be silently hidden by a future release.

## What is verified

| # | Check | Fails when |
|---|---|---|
| 1 | Module id uniqueness | Any id is duplicated |
| 2 | Quick-action id uniqueness | Any quick-action id collides |
| 3 | Category assignment | A module points at an unknown category |
| 4 | Icon presence | A module has no `icon` |
| 5 | Route presence | A module has no `to` or a non-absolute path |
| 6 | Route reachability | No file under `src/routes/**` matches `to` |
| 7 | Role sanity | `roles: []` (empty array) declared |
| 8 | Owner visibility | Any module hidden from `owner` |
| 9 | System Administrator visibility | Any module hidden from `admin` |
| 10 | Sidebar completeness (owner/admin) | Visible module missing from sidebar or duplicated |
| 11 | Global Search coverage | Visible module not discoverable via ⌘K |
| 12 | Favorites / Recent targets | User-prefs would reference an unknown id |
| 13 | Responsive parity | Desktop / Tablet / Mobile module sets diverge |

## Surfaces covered

- Sidebar (`getVisibleModulesByCategory`)
- Quick Access (`getAllQuickActions`)
- Dashboard Shortcuts (same source as sidebar)
- Global Search — ⌘K / Ctrl+K (`getModules()` + label + keywords)
- Favorites (user-prefs, module-id keyed)
- Recent Modules (user-prefs, module-id keyed)

## Roles matrix

| User-facing role | Registry role | Coverage assertion |
|---|---|---|
| Owner | `owner` | Sees every module |
| System Administrator | `admin` | Sees every module |
| Administrator | `admin` | ≥ 1 category visible |
| Manager | `finance_manager` | ≥ 1 category visible |
| Accountant | `accountant` | ≥ 1 category visible |
| Sales | `sales_manager` | ≥ 1 category visible |
| Purchase | `purchase_manager` | ≥ 1 category visible |
| Inventory | `warehouse_manager` | ≥ 1 category visible |
| Cashier | `cashier` | ≥ 1 category visible |

## Responsive tests

Registry is layout-agnostic; the same module set feeds Desktop, Tablet,
and Mobile shells. Tests re-read the registry per breakpoint and assert
byte-for-byte parity.

## Files added

- `vitest.config.ts` — Vitest + React + tsconfig-paths setup.
- `src/lib/navigation/__tests__/navigation-registry.test.ts` — 29 tests.
- `package.json` scripts: `test`, `test:nav`.

## Run

```bash
bun run test:nav
```

## Latest run summary

- Total registered modules: **113**
- Categories: **8** (Dashboard, Finance, Sales, Purchase, Inventory,
  Analytics, Report Center, Administration)
- Visible modules (owner / admin): **113 / 113**
- Hidden modules (owner / admin): **0 / 0**
- Duplicate module ids: **0**
- Duplicate quick-action ids: **0**
- Orphaned modules (unknown category): **0**
- Missing icons: **0**
- Missing routes: **0**
- Missing permissions (empty `roles: []`): **0**
- Modules missing from Global Search: **0**
- Test coverage: **29 tests across 6 suites**
- **Pass / Fail: 29 / 0 ✅**

## Regression guarantee

The `test:nav` script is intended to run in CI on every PR. Any future
change that:

- adds a module without a valid category / icon / route,
- duplicates an id across sidebar or quick-actions,
- hides a module from Owner or System Administrator,
- diverges the registry between Desktop / Tablet / Mobile,

will fail the suite and block the release.
