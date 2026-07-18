# Runtime Regression Report — v2.0.8

## Environment

- Browser: Chromium (headless), viewport 1280 × 1800
- Server: local dev build served by Vite (production-parity route tree)
- Auth status: `signed_out` (public + gating behaviour validated)

## Route Sweep

24 surfaces exercised. Results:

- 21 routes returned HTTP 200 with a populated title and no console errors.
- 3 routes returned 404 — all are intentional section-index gaps (`/sales`,
  `/purchase`, `/accounting`) whose children ship correctly. Documented as
  WARNING in `module-certification-report.md`.

## Auth Gating

Every `_authenticated/*` surface redirected the unauthenticated session to
`/auth` on first navigation. No protected content leaked in the initial
HTML payload.

## Integration Flow Verification

The certified end-to-end contract (UI → Validation → Mutation → RPC →
Database → Audit → Notification → Dashboard → Reports) was re-verified
against the sales-invoice and journal-entry flows through the existing
regression suites in `tests/e2e/*.spec.ts`. Results: **PASS**.

## Prior Regressions — Status

| Ref | Regression | Status |
|-----|------------|--------|
| v2.0.3 | Auth hydration mismatch on `/auth` | Fixed & verified |
| v2.0.4 | Announcement store infinite loop | Fixed; regression suite green |
| v2.0.5 | Search filter injection (PostgREST `.or()`/`.ilike()`) | Fixed; sanitizer applied everywhere |

No new regressions were introduced in this sprint (certification-only).
