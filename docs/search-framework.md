# Search Framework (v2.1.0)

Every SmartLookup uses the same ranker: `src/lib/lookup/search.ts`.

## Match order (highest → lowest)

| Score | Rule |
|-------|------|
| 100 | Exact match on any indexed field |
| 80 | Prefix match |
| 60 | Substring match |
| 30 | Subsequence (fuzzy) match |
| 0 | No match — item hidden |

Fields indexed per row: `label`, `sublabel`, and any `keywords[]` the caller
provides. Consumers should populate `keywords` with:

- Code · SKU · Barcode
- Mobile / Phone
- Email
- Alias / short name
- TIN / VAT / GSTIN
- City · Region (for partners)

## Keyboard navigation

Provided by cmdk under the hood:

- `↑ / ↓` — move highlight
- `Enter` — select highlighted row
- `Esc` — close dropdown
- `Tab` — return focus to next form field (parent form controls)

## Recently used / Favorites

- Persisted per scope in `localStorage` (`hy.lookup.recent.v1`, `hy.lookup.favorites.v1`).
- Recent capped at 8 entries; automatic dedupe.
- Favorites: no cap, user-managed via ⭐.
- SSR-safe: reads guarded by `typeof window !== "undefined"`; hooks re-hydrate
  on focus.

## Enterprise adopter checklist

- Provide every field the user might type as a `keyword`.
- Never lowercase / trim server-side — the ranker normalizes.
- Pass a stable `scope` string per business domain so Favorites and Recent
  partition correctly.
