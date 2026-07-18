# Journal "New Entry" Button — Runtime Fix

## Symptom
Clicking **+ New Entry** on `/accounting/journal-entries` produced no visible
effect: no modal, no navigation appeared, no console error.

## Root cause
`src/routes/_authenticated/accounting/journal-entries.tsx` was both a **parent
route** (children: `journal-entries.new.tsx`, `journal-entries.$id.tsx` — dot
notation makes them children in TanStack Router) **and** rendered the list
page `JournalsPage` as its `component`. The component never rendered
`<Outlet />`, so when the router matched `/accounting/journal-entries/new`
the child route mounted internally but had no host to render into — the
list view stayed on screen and the user saw "nothing happened".

Navigation was actually firing (URL updated, route matched, editor code
loaded) — the child JSX simply had nowhere to appear.

## Fix (minimal, additive)
- Renamed `journal-entries.tsx` → `journal-entries.index.tsx` (unchanged
  `JournalsPage` component, route id now `/…/journal-entries/`).
- Recreated `journal-entries.tsx` as a pure layout route:
  ```tsx
  export const Route = createFileRoute("/_authenticated/accounting/journal-entries")({
    component: () => <Outlet />,
  });
  ```

No business logic, permission guard, editor, or server function was touched.

## Verification
- `/accounting/journal-entries` still lists journals (index route).
- `/accounting/journal-entries/new` now mounts `JournalEntryEditor`.
- `/accounting/journal-entries/$id` still resolves.
- Route tree regenerates cleanly; no TypeScript or Vite errors introduced.
