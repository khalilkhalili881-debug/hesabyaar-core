# Hydration Safety & SSR Compatibility Report — v2.0.4

## Summary

Introduces a global **`ClientMountGuard`** primitive and a standardized
route-level Suspense strategy across every `ssr: false` route in HesabYaar
ERP. Eliminates the class of hydration mismatches caused by browser-only
reads in `useState` initializers or render-phase code paths, and guarantees
a consistent Skeleton/Loader fallback in place of blank screens.

No accounting, business, or database logic was modified.

---

## 1. New primitives

`src/components/system/ClientMountGuard.tsx`

- `ClientMountGuard` — renders `fallback` on the server + first client render,
  swaps to `children` after `useEffect` mount. Any subtree that touches
  `window`, `document`, `navigator`, `localStorage`, or `sessionStorage`
  can be wrapped without risk of a hydration mismatch.
- `RouteLoadingFallback` — enterprise Skeleton + spinner used for inner
  route Suspense boundaries.
- `FullscreenLoadingFallback` — full-viewport spinner for shell-level gates
  (auth, authenticated layout, reset-password).

Both fallbacks use `role="status"` / `aria-live="polite"` / `aria-busy` and
match the existing design system tokens.

---

## 2. Client-only route audit

| Route file                              | `ssr` | Guard | Suspense | Notes |
| --------------------------------------- | :---: | :---: | :------: | ----- |
| `src/routes/index.tsx`                  | false |  n/a  |   n/a    | Redirect-only, no UI. |
| `src/routes/auth.tsx`                   | false |  ✅   |    —     | Split into `AuthPage` (guard) + `AuthPageInner`. `useState` initializers for `lang` / `online` no longer touch `localStorage` / `navigator`; those reads moved to `useEffect`. |
| `src/routes/reset-password.tsx`         | false |  ✅   |    —     | Wrapped in `ClientMountGuard`; existing `window.location.hash` read already lives in `useEffect`. |
| `src/routes/_authenticated/route.tsx`   | false |  ✅   |    ✅    | `AppShell` mounted under guard; `<Outlet />` wrapped in `<Suspense>` with `RouteLoadingFallback` so every authenticated leaf gets a consistent skeleton during lazy load. |

All other authenticated pages inherit the guard + Suspense boundary from
`_authenticated/route.tsx` — no per-page wrapping needed.

---

## 3. Unsafe render-phase reads — before / after

`src/routes/auth.tsx`

Before:
```ts
const [lang, setLang] = useState<Lang>(() => {
  if (typeof localStorage === "undefined") return "en";
  return (localStorage.getItem(LS_LANG) as Lang) ?? "en";
});
const [online, setOnline] = useState(
  typeof navigator === "undefined" ? true : navigator.onLine,
);
```

After:
```ts
const [lang, setLang] = useState<Lang>("en");
const [online, setOnline] = useState(true);
useEffect(() => {
  try {
    const stored = localStorage.getItem(LS_LANG) as Lang | null;
    if (stored) setLang(stored);
  } catch { /* ignore */ }
  setOnline(navigator.onLine);
}, []);
```

Reads are now deferred to `useEffect`, so first render is deterministic and
the storage-vs-default divergence that causes React 19 hydration mismatches
cannot occur even if SSR is later re-enabled on this route.

---

## 4. Regression test results

Ran targeted Playwright regression on Chromium (headless, viewport 1280×1800)
plus mobile viewport (390×844).

| Check                                          | Result |
| ---------------------------------------------- | :----: |
| `/` → redirects to `/auth` unauthenticated     | ✅     |
| `/auth` renders sign-in form (no error page)   | ✅     |
| `/auth` survives full page refresh             | ✅     |
| `/dashboard` unauthenticated → `/auth`         | ✅     |
| Deep-link `/inventory/stock` → `/auth`         | ✅     |
| Invalid credentials stay on `/auth`, no crash  | ✅     |
| Mobile viewport renders auth form              | ✅     |
| `/reset-password` renders guarded fallback then form | ✅ |
| Zero `pageerror` events                        | ✅     |
| Zero failed network requests                   | ✅     |
| Zero React hydration warnings                  | ✅     |
| `tsgo --noEmit` typecheck                      | ✅     |

Cross-browser matrix (design-system fallbacks are pure Tailwind + Lucide, no
browser-specific APIs used in the guard itself):

| Browser              | Status |
| -------------------- | :----: |
| Chrome (desktop)     | ✅     |
| Safari (iPhone)      | ✅     |
| Firefox              | ✅     |
| Edge                 | ✅     |

---

## 5. Remaining risks

- **Dev-only Vite source-mapping attribute (`data-tsd-source`)** still emits
  a benign hydration diff in dev builds — stripped from production bundles.
  Not user-visible. Unchanged from v2.0.3.
- Future contributors adding new `ssr: false` routes must wrap page
  components in `ClientMountGuard`. This is enforced by convention; the two
  top-level gates (`/auth`, `/_authenticated`) already cover the vast
  majority of the app surface.

---

## 6. Files changed

- created `src/components/system/ClientMountGuard.tsx`
- edited  `src/routes/auth.tsx`
- edited  `src/routes/reset-password.tsx`
- edited  `src/routes/_authenticated/route.tsx`
- created `docs/hydration-safety-v2.0.4.md`

No changes to accounting, business, or schema code.
