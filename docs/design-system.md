# HesabYaar ERP — Design System v1.6.0

**Status:** Active
**Scope:** Visual + UX only. No business logic, database, accounting, or API contracts were changed.

---

## 1. Purpose

Establish a single, enterprise-grade design language across HesabYaar ERP that is comparable in polish to Microsoft Dynamics 365, SAP Fiori, Oracle NetSuite, Odoo Enterprise, Stripe Dashboard, Linear, and Notion.

The design system is implemented as **semantic CSS tokens** in `src/styles.css` and consumed through Tailwind v4 utilities and shadcn/ui primitives. Components never hard-code colors — they always read from tokens so light/dark themes and future re-skins stay consistent.

---

## 2. Token Architecture

Tokens live in three layers:

| Layer | File | Purpose |
|-------|------|---------|
| Raw values | `:root` / `.dark` in `src/styles.css` | oklch color primitives |
| Semantic aliases | `@theme inline` in `src/styles.css` | Map raw → `--color-*` |
| Utilities | Tailwind v4 auto-generated | `bg-primary`, `text-success`, etc. |

Rule: **components import tokens, never hex values.**

---

## 3. Color System

### 3.1 Brand
| Token | Hex | Tailwind utility |
|-------|-----|------------------|
| Primary (Deep Navy) | `#1E3A8A` | `bg-primary` / `text-primary` |
| Secondary surface | `#F1F5F9` derivative | `bg-secondary` |
| Brand Emerald | `#059669` | `bg-brand-emerald` |
| Brand Amber | `#F59E0B` | `bg-brand-amber` |

### 3.2 Status
| Token | Hex | Usage |
|-------|-----|-------|
| Success | `#16A34A` | Approved, Posted, Paid |
| Warning | `#EA580C` | Pending, Overdue soon |
| Danger  | `#DC2626` | Cancelled, Failed, Overdue |
| Info    | `#0EA5E9` | Draft, Informational |

### 3.3 Neutrals
| Token | Hex |
|-------|-----|
| Background | `#F8FAFC` |
| Surface / Card | `#FFFFFF` |
| Sidebar | `#0F172A` |
| Text primary | `#0F172A` |
| Text secondary | `#64748B` |
| Border | `#E2E8F0` |
| Muted | `#F1F5F9` |

### 3.4 Charts
Palette (`--chart-1..5`): Navy → Emerald → Amber → Info → Red. Applied consistently by Recharts wrappers.

### 3.5 Dark Mode
Full dark equivalents defined under `.dark`. Every semantic token has a matching dark value; contrast targets WCAG AA.

---

## 4. Typography

| Role | Size | Weight | Notes |
|------|------|--------|-------|
| Display | `text-4xl` | 700 | Dashboard heroes |
| Heading (H1) | `text-2xl` | 600 | Page titles |
| Subheading (H2) | `text-xl` | 600 | Section blocks |
| Body | `text-sm` | 400 | Default body text |
| Caption | `text-xs` | 500 | Meta / helper |
| Numbers / Tables | `tabular-nums` | 500 | KPI cards, ledgers |

Font stack inherits the system defaults registered by the shell to keep bundle size low and rendering fast.

---

## 5. Radius, Spacing, Elevation

- Base radius: `--radius: 0.5rem` (buttons, inputs, cards)
- Spacing scale: Tailwind default (4px grid)
- Elevation: use shadcn defaults (`shadow-sm`, `shadow-md`) — no arbitrary shadows in components
- Compact density mode via `data-density="compact"` on `:root` (existing)

---

## 6. Component Contracts

- **Buttons** – variants: `default`, `secondary`, `outline`, `ghost`, `destructive`. Icon buttons must set `aria-label`.
- **Badges** – Status badges map 1:1 to the status token table above.
- **Tables** – sticky headers, zebra rows via `bg-muted/40`, right-aligned numeric columns with `tabular-nums`.
- **Forms** – 12-col grid on desktop, single column on mobile; helper text uses `text-muted-foreground`; error text uses `text-destructive`.
- **Dialogs / Popovers / Tooltips** – shadcn Radix primitives only; do not build custom overlays.

---

## 7. Iconography

- Single family: **lucide-react**.
- Every navigation module has an icon assigned in `src/lib/navigation/modules.tsx`.
- Icon size defaults: `16px` inline, `20px` sidebar, `24px` headers.
- Decorative icons: `aria-hidden`. Meaningful icons in icon-only buttons: `aria-label`.

---

## 8. Motion

Subtle only — 150–200ms ease-out for hover/active, 200ms fade + 8px translate for dialogs. No parallax, no auto-playing animations. Respect `prefers-reduced-motion`.

---

## 9. Accessibility

- WCAG AA contrast for all token pairs (light + dark verified).
- Focus rings via `--ring` (navy) always visible on keyboard focus.
- Radix primitives handle roles / keyboard nav out of the box.
- Tap targets ≥ 44×44px on mobile.

---

## 10. Governance

- New colors → add to `:root`, `.dark`, and `@theme inline`.
- Never hard-code hex in components.
- Never edit certified modules for aesthetics unless routed through a design-system PR.
- Version this document alongside `src/styles.css` changes.
