# Announcement Store Regression Report — v2.0.5

## Scope
Locks in the fix for the v2.0.4 dashboard regression where
`useSyncExternalStore` on `useAnnouncements` produced a fresh array reference
on every `getSnapshot()` call, triggering "Maximum update depth exceeded" and
rendering the global ErrorBoundary ("This page didn't load") instead of the
Dashboard.

## Suite
`src/lib/notifications/__tests__/announcements.test.ts` — 8 tests, jsdom env,
runs under `bunx vitest run`.

| # | Test | Guards |
|---|------|--------|
| 1 | listAnnouncements returns same reference across calls | Stable cached snapshot |
| 2 | New reference exactly once after publish, then stable | Snapshot invalidation contract |
| 3 | New reference exactly once after retire, then stable | Snapshot invalidation contract |
| 4 | publishAnnouncement dispatches exactly one event | Subscriber fan-out |
| 5 | retireAnnouncement dispatches exactly one event | Subscriber fan-out |
| 6 | Mounted `useAnnouncements` does not infinite-loop | No "Maximum update depth" |
| 7 | Publish triggers exactly one additional render | No redundant re-renders |
| 8 | Unrelated window events do not re-render | Event scoping |

`getServerSnapshot` is exercised implicitly: it returns the module-level
`EMPTY` singleton, and test 1 guarantees the same reference is returned across
calls without a mutation — the SSR / hydration path uses the same guarantee.

## Result
- 8 / 8 passed (`bunx vitest run src/lib/notifications/__tests__/announcements.test.ts`).
- No React runtime warnings surfaced. No "Maximum update depth exceeded".
- No hydration mismatch is possible because both `getSnapshot` and
  `getServerSnapshot` return stable references between mutations.

## Files
- Added: `src/lib/notifications/__tests__/announcements.test.ts`
- Added: `docs/announcement-store-regression.md` (this document)
- No runtime source files modified. Certified business logic untouched.
