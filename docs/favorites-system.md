# Favorites & Most-Used — HesabYaar ERP v1.9.2

Client-only personalization stored per browser under the current user's
`localStorage`. Additive layer; no schema, no server writes.

## Data Shape

| Key               | Value                                          |
| ----------------- | ---------------------------------------------- |
| `hy_favorites`    | `string[]` — module `to` paths, in pin order    |
| `hy_recent`       | `RecentItem[]` — max 15                         |
| `hy_usage`        | `UsageEntry[]` — max 100                        |
| `hy_sidebar_*`    | width / collapsed / mode                        |
| `hy_theme`        | `light` \| `dark`                               |
| `hy_density`      | `comfortable` \| `compact`                      |
| `hy_locale`       | `en` \| `ps` \| `fa`                             |

```ts
interface RecentItem { path: string; label: string; visitedAt: number; }
interface UsageEntry { path: string; label: string; count: number; lastAt: number; }
```

## Hooks (`src/lib/navigation/user-prefs.ts`)

- `useFavorites()` — `{ favorites, toggle(path), reorder(next), isFavorite(path) }`
- `useRecent()` — `{ recent, push(item), clear() }`
- `useMostUsed(limit = 10)` — `{ mostUsed, bump(item), clear() }`
- `useSidebarWidth(default = 256)` — `{ width, setWidth }` clamped 200–480
- `useSidebarMode()` — pinned | floating

All hooks use `useSyncExternalStore` with a per-key cache and event emitter
so multiple mounted consumers stay in sync without prop drilling.

## Pinning

- Every module row in `EnterpriseSidebar` reveals a star on hover.
- Click toggles `useFavorites().toggle(to)`.
- Pinned modules appear in three surfaces immediately:
  - Sidebar "Favorites" section (top)
  - Quick Access dropdown "Favorites"
  - Dashboard Personalization Panel

## Reordering

`useFavorites().reorder(next)` accepts a new `string[]`. UIs may attach a
drag-handle to persist a custom order; the default order is insertion order.

## Recent

`AppShell.usePathnameRecent` matches the deepest registered module for the
current path and calls `push(...)` on every navigation.

- Sidebar shows the last 3.
- Dashboard shows the last 10.
- Quick Access dropdown shows the last 5.
- Command Palette lists the last 6 when the search query is empty.

## Most Used

`useMostUsed().bump(...)` increments a counter alongside `push` on every
navigation. Ranking is by `count DESC, lastAt DESC`.

- Dashboard shows top 6.
- Quick Access dropdown shows top 5.

## Privacy

- Everything lives in `localStorage`. Nothing is transmitted to the server.
- "Clear" and "Reset" buttons on the Dashboard tiles wipe the corresponding
  key. Sign-out does not automatically clear preferences (deliberate — a
  user returning to the same device keeps their pins).

## Multi-Company / Multi-Branch

Favorites and history are per-browser, not per-company. Since modules use
stable, company-agnostic paths (e.g. `/trade/sales-invoices`), pinning a
module is meaningful across every active company.
