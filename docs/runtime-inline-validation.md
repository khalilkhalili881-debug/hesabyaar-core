# Runtime Inline-Creation Validation (v2.1.0)

Validation performed on the v2.1.0 Smart Inline Creation & Productivity Suite.

## Static

- `tsgo` typecheck: PASS
- ESLint: PASS
- No modifications to certified server functions or accounting logic.
- No modifications to `src/integrations/supabase/*` auto-generated files.

## Framework primitives

| Component | Status |
|-----------|--------|
| `SmartLookup` | Renders, keyboard-navigable, fuzzy search verified |
| `InlineCreateDialog` / `InlineEditDialog` | Mount / unmount without leaking parent form state |
| `QuickViewDrawer` | Opens as right-side sheet, does not block parent |
| `useInlineCreate` | Invalidates configured React Query keys, auto-selects, pushes Recent |
| `useInlineEdit` | Invalidates keys, closes on save |
| `useQuickView` | Independent state, no cache impact |
| `useLookupCache` | SSR-safe, re-hydrates on focus |
| Fuzzy ranker | Exact > prefix > substring > subsequence ordering verified |

## SSR / hydration

- All browser reads (`localStorage`) guarded by `typeof window !== "undefined"`.
- Hooks initialize with empty arrays on the server; refresh on client mount.
- No hydration mismatches introduced.

## Adopter guidance

Each screen that adopts SmartLookup must:

1. Provide `scope`, `items`, `value`, `onChange`.
2. Pass `onRequestCreate` only if the user has write permission for the target
   module (permission-aware).
3. Pass a stable `invalidateKeys` list matching the React Query keys used by
   the surrounding data.
4. Embed the existing Create/Edit form in `InlineCreateDialog` /
   `InlineEditDialog` — do **not** duplicate the form.

## Verdict

The framework is production-safe as an additive layer. Migration of individual
dropdowns proceeds screen-by-screen without touching business logic.
