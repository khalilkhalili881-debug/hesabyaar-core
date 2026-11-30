# eKhata — Minimal Clean Brand Guidelines

## 1. Brand Essence

eKhata is a **premium enterprise ERP** — trusted infrastructure for finance, accounting, sales, purchasing, inventory, and analytics teams. The brand should always feel:

- **Professional** — measured, precise, quietly confident
- **Trustworthy** — the numbers are right, the audit trail is clean
- **Modern** — clean surfaces, generous whitespace, no visual noise
- **Fast** — every interaction is snappy and predictable
- **Premium** — comparable to Stripe, Linear, Notion, SAP Fiori
- **Friendly** — human copy, helpful empty states, never scolding

Reject: cartoonish gradients, playful mascots, neon accents, over-decorated dashboards.

## 2. Logo & Wordmark

- Use the official Open Wing ek symbol and eKhata lockup supplied by the brand owner.
- Preserve the artwork and proportions; render black on light surfaces and invert to white on dark surfaces.
- Use the symbol in compact navigation and the lockup in expanded navigation and sign-in screens.
- Leave clear space around the artwork; do not stretch it, add shadows, or place it on busy imagery.

## 3. Color Palette

### Primary
| Role | Hex | Notes |
|------|-----|-------|
| Deep Slate | `#1E293B` | Primary CTAs and active navigation |
| Emerald | `#047857` | Income, cash, positive balances and profits |
| Soft Red | `#CB4248` | Expenses, payables and losses; subtle tinted surfaces |

### Status
| Role | Hex |
|------|-----|
| Success | `#047857` |
| Warning | `#EA580C` |
| Danger  | `#DC2626` |
| Info    | `#475569` |

### Neutrals
| Role | Hex |
|------|-----|
| Background | `#F8FAFC` |
| Surface | `#FFFFFF` |
| Sidebar | `#FFFFFF` |
| Text primary | `#0F172A` |
| Text secondary | `#64748B` |
| Border | `#E2E8F0` |
| Muted | `#F1F5F9` |

These are role references; the authoritative light/dark OKLCH tokens live in `src/styles.css`. Product surfaces consume semantic tokens, never hex. Light borders use slate-200 and dark borders slate-800. Use generous whitespace, crisp slate typography, and restrained accents across the five-pillar financial dashboard.

## 4. Typography

- **System UI stack** for maximum legibility and performance.
- Numbers use `tabular-nums` throughout financial screens.
- Hierarchy — Display → Heading → Subheading → Body → Caption. Do not invent intermediate sizes.
- Sentence case for all UI copy including buttons ("Save changes", not "SAVE CHANGES").

## 5. Iconography

- **lucide-react** exclusively.
- One meaningful icon per navigation module.
- Never mix outline/filled families.

## 6. Voice & Tone

- **Clear** — say what will happen: "Post journal entry", not "Submit".
- **Concise** — one sentence beats three.
- **Neutral & respectful** — never blame the user. Errors explain what to do next.
- **Professional-friendly** — no emojis in production surfaces, no slang.

Examples:
| Instead of | Write |
|------------|-------|
| "Oops! Something went wrong." | "Couldn't save. Check your connection and try again." |
| "Are you sure?" | "Delete invoice INV-2041? This can't be undone." |
| "Data loaded successfully!" | "Loaded 128 entries." |

## 7. Data & Numbers

- Currency: use the company's configured currency, right-aligned, `tabular-nums`, two decimals unless the currency dictates otherwise.
- Dates: locale-aware, medium format (e.g. `13 Jul 2026`).
- Percentages: one decimal for KPIs, integer for chart labels.
- Never show raw JSON, UUIDs, or DB column names in end-user copy.

## 8. Motion

- Subtle only: 150–200ms ease-out.
- Purposeful: acknowledge action, guide focus.
- Respect `prefers-reduced-motion`.
- No looping animations on dashboards.

## 9. Accessibility

- WCAG AA is the minimum bar.
- All interactive elements keyboard-reachable with visible focus.
- Screen-reader labels on every icon-only control.
- Color is never the only signal — pair with text or icon.

## 10. Do / Don't

✅ Do
- Use tokens for every color, radius, shadow.
- Keep one primary action per screen.
- Preserve certified modules — visual polish only.

❌ Don't
- Introduce new brand colors without updating tokens + this document.
- Use gradients, glassmorphism, or decorative illustrations on financial screens.
- Bypass shadcn/Radix primitives for custom overlays.
- Ship copy that blames or confuses the user.

---

**Version:** 1.6.0
**Owner:** eKhata Design System
**Scope:** UI/UX and brand only — no business logic, database, or accounting changes.
