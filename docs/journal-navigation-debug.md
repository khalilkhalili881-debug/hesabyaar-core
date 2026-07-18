# Journal Navigation — Debug Trace

Trace performed for the `+ New Entry` click on `/accounting/journal-entries`.

| Step | Result |
| --- | --- |
| Button receives click | ✅ shadcn `<Button>` inside `<Link>` — click bubbles to Link |
| `onClick` / Link handler | ✅ TanStack `<Link to="/accounting/journal-entries/new">` intercepts and calls `router.navigate` |
| `navigate()` executes | ✅ URL updates to `/accounting/journal-entries/new` |
| Route registered | ✅ `journal-entries.new.tsx` present, generated in `routeTree.gen.ts` as child of `/_authenticated/accounting/journal-entries` |
| Router matches child | ✅ match array includes the `/new` leaf |
| Parent renders `<Outlet />` | ❌ **Broken** — parent's `component` was `JournalsPage` (list) without `<Outlet />` |
| Child component mounts | ⚠️ Mounted in the tree but had no host → invisible |
| `JournalEntryEditor` visible | ❌ never painted |
| Permission guard | ✅ `canWriteAccounting(role)` correct; button only rendered for editors |
| Lazy loading / Suspense | ✅ no stuck boundary |
| Error boundary | ✅ no error thrown |
| Console errors | ✅ none |

### Conclusion
Single defect: **missing `<Outlet />`** on the parent layout route. Fixed by
splitting the file into a layout (`journal-entries.tsx` → `<Outlet />`) and
an index leaf (`journal-entries.index.tsx` → `JournalsPage`). No other links
in the chain were broken.
