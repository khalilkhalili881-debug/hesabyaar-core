# Productivity Suite (v2.1.0)

The v2.1.0 UI framework extends every transaction form with enterprise
productivity primitives. Adopters opt in as they refactor screens — none of
this modifies certified accounting logic.

## Form-level features

| Feature | Owner |
|---------|-------|
| Auto Save Draft | Consumer form (React Hook Form `useWatch` → debounced localStorage under `hy.draft.<route>`) |
| Undo / Redo | Consumer form (RHF history stack) |
| Duplicate Transaction | Route action — "Duplicate" opens editor pre-filled from the source doc |
| Copy From Previous | Editor toolbar — SmartLookup scoped to the same doc type |
| Recent Records | `useLookupCache(scope).recent` |
| Favorites | `useLookupCache(scope).favorites` |
| Templates | Consumer store; can reuse `hy.templates.<scope>` localStorage key |
| Smart Suggestions | SmartLookup ranking + Recent priority |

## Keyboard shortcuts

Standardized across editors:

| Combo | Action |
|-------|--------|
| `Ctrl+S` / `⌘S` | Save |
| `Ctrl+Enter` / `⌘Enter` | Post / Confirm |
| `Esc` | Close modal / cancel dropdown |
| `Tab` / `Shift+Tab` | Field navigation |
| `Ctrl+K` / `⌘K` | Command palette |
| `Ctrl+/` | Keyboard shortcuts dialog |

Shortcuts are wired in `KeyboardShortcutsDialog` and `CommandPalette` — no
per-form registration required for the globals.

## Cross-cutting UX

- Desktop · Tablet · Mobile responsive (SmartLookup popover clamps to
  `min(28rem, 90vw)`).
- Dark Mode / Light Mode inherited from design system.
- Accessibility: `role="combobox"`, `aria-expanded`, `aria-label` on icon
  buttons, focus return after modal close.
- RTL Ready — no hardcoded left/right, uses logical spacing utilities.
- Offline Ready — lookups render from the last cached query; Create actions
  queue through the offline transaction engine when disconnected.
- Online Sync Ready — after reconnect, cache invalidation triggers a natural
  refresh.
