# Playwright Guide (v1.9.3)

Practical reference for extending the HesabYaar E2E suite.

## Install

```bash
bun add -d @playwright/test
bunx playwright install                  # Chromium + Firefox + WebKit
bunx playwright install --with-deps      # add OS dependencies on Linux CI
```

## Project matrix (`playwright.config.ts`)

| Project           | Browser  | Device               |
| ----------------- | -------- | -------------------- |
| chromium-desktop  | Chromium | 1440 × 900           |
| firefox-desktop   | Firefox  | 1440 × 900           |
| webkit-desktop    | WebKit   | 1440 × 900           |
| chromium-tablet   | Chromium | iPad (gen 7)         |
| chromium-mobile   | Chromium | Pixel 7              |
| webkit-mobile     | WebKit   | iPhone 14            |

Run a single project:

```bash
bunx playwright test --project=webkit-mobile
```

## Fixtures

`tests/e2e/fixtures.ts` extends the base `test` with an `authedPage`
fixture. Use it whenever you need a signed-in browser:

```ts
import { test, expect } from "./fixtures";

test("dashboard opens", async ({ authedPage: page }) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("navigation")).toBeVisible();
});
```

Credentials come from `HY_E2E_USER` / `HY_E2E_PASS`. Missing credentials
skip auth-dependent tests instead of failing them.

## Selector style

- Prefer `getByRole` + accessible name — this doubles as an accessibility
  assertion.
- Fall back to `getByLabel`, `getByPlaceholder`, `getByText` for form
  fields and copy.
- Only reach for `data-testid` when semantic queries cannot express intent
  (e.g. deep chart internals).
- Never assert on Tailwind class names — they are volatile.

## Debugging

```bash
bunx playwright test --ui                # interactive time-travel UI
bunx playwright test --debug              # inspector, one browser
bunx playwright show-report               # open the last HTML report
bunx playwright test --trace on           # force trace for a run
```

Traces, screenshots, and video for failed cases are stored under
`test-results/` and referenced from the HTML report.

## Tags

- `@smoke` — pre-release gate; kept intentionally small.
- Tag a new test by including the tag in its title:
  `test("landing renders @smoke", ...)`.

## CI recipe (GitHub Actions)

```yaml
- uses: oven-sh/setup-bun@v2
- run: bun install
- run: bunx playwright install --with-deps
- run: bun run test:e2e
  env:
    CI: "1"
    HY_E2E_USER: ${{ secrets.HY_E2E_USER }}
    HY_E2E_PASS: ${{ secrets.HY_E2E_PASS }}
- if: always()
  uses: actions/upload-artifact@v4
  with:
    name: playwright-report
    path: playwright-report/
```

## Local troubleshooting

- **Port 8080 already in use** — the config reuses an existing dev server.
  If a stale process is bound, kill it or set `HY_E2E_BASE_URL` to a
  different origin.
- **Firefox / WebKit fail on Linux without deps** — run
  `bunx playwright install --with-deps`.
- **Auth flake in CI** — bump `test.setTimeout` or verify the seeded QA
  user still exists.
