# Navigation UX — HesabYaar ERP v1.9.2

Enterprise navigation experience modeled on SAP Fiori, Microsoft Dynamics 365
and Oracle NetSuite. All additions are additive — no certified business
functionality, database schema, API contract or posting logic was changed.

---

## Surfaces

| Surface           | Source                                     | Role-aware |
| ----------------- | ------------------------------------------ | ---------- |
| Enterprise Sidebar| `EnterpriseSidebar.tsx` + registry         | Yes        |
| Command Palette   | `CommandPalette.tsx` (⌘K / Ctrl-K)          | Yes        |
| Quick Access Menu | `QuickActionsMenu.tsx` (header "Quick")     | Yes        |
| Dashboard Panel   | `PersonalizationPanel.tsx` (fav/recent/most)| Yes        |
| User Menu         | `UserMenu.tsx`                              | Yes        |
| Keyboard Help     | `KeyboardShortcutsDialog.tsx` (`?`)         | —          |

All surfaces read the same **navigation registry**
(`src/lib/navigation/registry.ts`) so a single module registration surfaces
everywhere. Visibility is gated by `isModuleVisible(mod, role)`.

## Sidebar

- **Collapsible**: ⌘/Ctrl-B toggles between 64px (icon) and 256px (full) modes.
- **Pinned by default**: sticky on desktop, sheet-based on mobile/tablet.
- **State persistence**: `hy_sidebar_collapsed`, `hy_sidebar_width`,
  `hy_sidebar_mode` in `localStorage`.
- **Star toggle**: every module in the sidebar reveals a star on hover to
  pin/unpin from favorites.
- **Category grouping**: 8 categories × sub-categories, auto-expands the
  category containing the current route.
- **Smooth width transition**: `transition-[width] duration-200`.

## Quick Access Menu

The "Quick" button in the top-right header opens a four-section dropdown:

1. **Favorites** — starred modules
2. **Most Used** — top 5 by frequency, with visit counts
3. **Recent** — last 5 pages
4. **Create New** — role-scoped module-declared quick actions

## Command Palette (⌘K / Ctrl-K)

Indexes and searches across:

- Modules & reports (via registry keywords)
- Business partners (customers & suppliers by display name)
- Products (by name and SKU)
- Sales invoices (by document number)
- Recent pages
- Quick actions

Debounced Supabase queries fire only when the query is ≥ 2 characters and a
company is selected.

## Keyboard Shortcuts

| Keys              | Action                       |
| ----------------- | ---------------------------- |
| `⌘/Ctrl + K`      | Open global search           |
| `⌘/Ctrl + B`      | Toggle sidebar               |
| `?`               | Show keyboard shortcuts help |
| `Esc`             | Close dialog / panel         |

The `?` listener ignores typing in inputs, textareas and content-editable.

## User Menu

- Email + company + role summary
- Theme (light / dark)
- Density (comfortable / compact)
- Language (English, Pashto, Dari — Pashto/Dari are RTL)
- Company & profile
- Settings
- **Keyboard shortcuts** (opens the help dialog)
- Sign out

## Icons & Badges

- All modules/categories use consistent Lucide icons via the registry.
- Feature flags render as inline badges: `BETA`, `PRO`, `EXP`.
- Module-declared `badge` (e.g. `!` on Reorder Alerts) renders inline.

## Mobile

- Off-canvas sheet sidebar via hamburger.
- Icon-only search button.
- Quick Access reduced to icon-only.
- Company/branch selectors hidden below `sm` (available via user menu).

## Accessibility

- Every icon-only button has `aria-label`.
- Keyboard listener guards against firing shortcuts while typing.
- Radix-based Dialog, DropdownMenu, Command primitives — correct ARIA out
  of the box.
- Semantic tokens (`text-foreground`, `bg-background`, `text-muted-foreground`)
  keep contrast AA in both light and dark modes.

## Performance

- Registry uses in-memory arrays and `getVisibleModulesByCategory` sorts
  once per role change (memoized).
- `useSyncExternalStore` snapshots are cached; no per-render JSON parse.
- Command palette entity queries are gated on `enabled` to avoid work when
  the palette is closed or query is too short.
- Recent list is capped at 15, usage table at 100 entries.
