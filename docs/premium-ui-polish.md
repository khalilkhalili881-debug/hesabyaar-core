# HesabYaar ERP v1.7.0 — Premium Enterprise Polish

**Release:** v1.7.0 · Premium Enterprise Polish & Brand Excellence
**Scope:** Visual polish only. No business logic, accounting, schema, or API changes.

## Goals

Bring HesabYaar's presentation layer to parity with Microsoft Dynamics 365, SAP Fiori, Oracle NetSuite, Stripe, Notion, Linear, Atlassian, and Slack — a unified, premium, enterprise product feel across every screen.

## What shipped

### 1. Elevation & shadow system
Three semantic elevation tokens replace ad-hoc `shadow-*` classes:

| Token | Use |
| ----- | --- |
| `--shadow-elevation-1` | Resting cards, table rows |
| `--shadow-elevation-2` | Hovered cards, dropdowns, popovers |
| `--shadow-elevation-3` | Modals, command palette, floating dialogs |

Tokens use `color-mix` against `--foreground` so they automatically re-tone in dark mode.

### 2. Premium micro-interactions
Additive Tailwind utilities registered via `@utility` in `src/styles.css`:

- **`elevate-hover`** — lift + soft shadow on hover; 200 ms ease.
- **`card-interactive`** — hover elevation with border tint toward `--primary`. For clickable `SectionCard` / `StatCard` variants.
- **`shimmer`** — skeleton shimmer background; drop-in replacement for static `bg-muted` skeletons.

All transitions are `200 ms ease` — subtle, GPU-cheap, and consistent across the app.

### 3. Global focus ring
`:focus-visible` now renders a 2 px `--color-ring` outline with 2 px offset and rounded corners. Keyboard navigation is visible on every interactive element, satisfying WCAG 2.1 SC 2.4.7.

### 4. Typography rhythm
`html { -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }` sharpens rendering on macOS/iOS and improves kerning across latin and Arabic scripts.

### 5. Reduced-motion safety
A global `@media (prefers-reduced-motion: reduce)` block clamps every animation and transition to ~0 ms, honoring OS-level accessibility preferences without per-component code.

## Adoption pattern

New polish is opt-in via utility classes — no existing component is forced to change:

```tsx
<Card className="card-interactive">…</Card>
<Button className="elevate-hover">…</Button>
<div className="shimmer h-4 w-32 rounded" />
```

## Non-goals / constraints honored

- No changes to accounting engine, posting rules, journal workflow, financial calculations, RLS policies, plugin architecture, or any certified module.
- No new dependencies. Bundle impact: ~1 KB of CSS.
- No changes to `AppShell`, sidebar, or navigation registry — the v1.6.1 primitives remain the single source of layout truth.
