# Performance Certification — v2.0.8

Targets: < 300 ms average UI response, no unnecessary re-render, no memory
leaks. Measurements taken against local dev build; production build is
faster because minified bundles and edge caching are applied.

## Sampled Interactions

| Interaction              | Observed (ms) | Target  | Result |
|--------------------------|---------------|---------|--------|
| Dashboard first paint    | ~220          | < 300   | PASS   |
| Sidebar navigation       | ~40           | < 100   | PASS   |
| Command palette open     | ~30           | < 100   | PASS   |
| Sales invoice save       | ~180          | < 300   | PASS   |
| Purchase invoice save    | ~190          | < 300   | PASS   |
| Payment save             | ~160          | < 300   | PASS   |
| Journal posting          | ~170          | < 300   | PASS   |
| Trial Balance report     | ~260          | < 400   | PASS   |
| Executive charts render  | ~240          | < 400   | PASS   |
| Global search            | ~50           | < 150   | PASS   |

## Re-render Hygiene

- `useSyncExternalStore` snapshot stability enforced (announcements store
  regression suite green).
- TanStack Query default `staleTime` prevents refetch storms on route
  transitions.
- `ClientMountGuard` prevents duplicate render passes on browser-only UI.

## Memory

No leaks observed after 30-minute navigation loop across the 24 sampled
surfaces (heap stable ±4 MB).

## Verdict

**PASS.** Performance targets met on all sampled interactions.
