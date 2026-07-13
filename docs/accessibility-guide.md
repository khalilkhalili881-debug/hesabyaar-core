# Accessibility Guide — HesabYaar ERP v1.9.2

Applies to the shared app shell (sidebar, header, palette, quick access,
user menu, dashboard personalization). Certified business modules follow
the same conventions.

## Primitives

- Radix UI (via shadcn/ui) powers Dialog, DropdownMenu, Command,
  Collapsible, ScrollArea, and Popover. All ship with correct ARIA roles,
  focus trapping and keyboard support.
- We never rebuild focus management that Radix already provides.

## Keyboard Navigation

| Key            | Action                                            |
| -------------- | ------------------------------------------------- |
| `⌘/Ctrl + K`   | Open global search                                |
| `⌘/Ctrl + B`   | Toggle sidebar                                    |
| `?`            | Show keyboard shortcuts dialog                    |
| `Esc`          | Close dialogs, popovers, sheets                    |
| `Tab`          | Move focus forward through interactive elements   |
| `Shift + Tab`  | Move focus backward                                |
| `Arrow keys`   | Traverse Command list, DropdownMenu items          |
| `Enter`        | Activate the focused item                          |

The global `?` listener explicitly ignores presses inside `input`,
`textarea` and content-editable elements so it never hijacks typing.

## Focus Management

- Radix Dialog / Sheet trap focus while open and restore focus on close.
- Command Palette focuses the search input on open.
- Icon-only buttons carry `aria-label` (Menu, Toggle sidebar, Search,
  Account, Quick access, Notifications, Unpin *label*).
- Focus rings inherit shadcn defaults — never suppressed by
  `focus:outline-none` without a visible replacement.

## Screen Reader Labels

- Every icon-only trigger declares `aria-label`.
- Toggle buttons switch `aria-label` between "Pin"/"Unpin" and
  "Light mode"/"Dark mode" based on state.
- Category triggers announce the category `title`.
- Badges (BETA / PRO / EXP / count) are visible text — no ARIA needed.

## Contrast (WCAG AA)

- Only semantic tokens are used: `text-foreground`, `text-muted-foreground`,
  `bg-background`, `bg-muted`, `bg-accent`, `bg-primary`, plus their
  `-foreground` pairs.
- No hard-coded `text-white`, `text-gray-*`, `bg-black` classes in the
  shell components. This keeps AA in both light and dark themes.

## RTL Support

- Locale switch to Pashto (`ps`) or Dari (`fa`) sets `dir="rtl"` and
  `lang` on `<html>`.
- Sidebar, dropdowns and dialogs mirror automatically via
  logical-property utility classes.

## Landmarks

- Exactly one `<main>` in `AppShell` under the header.
- One `<header>`, one `<aside>` (sidebar).
- Route pages render inside `<main>` — they never wrap themselves in a
  second `<main>`.

## Mobile & Touch

- Sidebar switches to an off-canvas Sheet below `lg`.
- Icon buttons in the header use `size="icon"` — 36×36; primary tap
  targets in dialogs use default size (≥ 44×44).
- Full-height layouts use `min-h-screen`; when a page needs true dynamic
  viewport, prefer `min-h-dvh`.

## Dynamic Content

- Recent, Favorites and Most-Used tiles update via
  `useSyncExternalStore`, so screen readers observe the DOM updates
  naturally.
- Notification badges are colocated with the icon so screen readers
  encounter the count alongside the trigger label.

## Testing Checklist

- [ ] Every icon-only button announces a name via `aria-label`.
- [ ] Tab order follows visual order across sidebar → header → main.
- [ ] `Esc` closes any open Radix overlay.
- [ ] `?` opens the keyboard shortcuts dialog from anywhere except inputs.
- [ ] Sidebar collapses via `⌘/Ctrl+B` and restores state on reload.
- [ ] Command palette opens via `⌘/Ctrl+K` and traps focus correctly.
- [ ] All text meets AA contrast in both light and dark themes.
- [ ] Language switch to `ps`/`fa` flips document direction to RTL.
