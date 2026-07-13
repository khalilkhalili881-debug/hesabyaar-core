# HesabYaar ERP — UI Style Guide v1.6.0

Practical patterns for building screens with the v1.6.0 design system. Use this as the reference when composing pages; use `docs/design-system.md` for the token reference and `docs/brand-guidelines.md` for brand voice.

---

## 1. Page Layout

```
AppShell
├── Sidebar (collapsible, deep navy)
├── Top bar (breadcrumbs • search • company/branch • quick actions • notifications • user)
└── Main
    ├── Page header (title + subtitle + actions)
    ├── KPI / filter strip (optional)
    └── Content (table, form, dashboard grid)
```

- Wrap main content in `<main className="p-6 md:p-8 space-y-6">`.
- Page title: `text-2xl font-semibold tracking-tight`.
- Actions on the right in a `flex gap-2` cluster.

## 2. Sidebar

- Background `bg-sidebar`, foreground `text-sidebar-foreground`.
- Section labels: `text-xs uppercase tracking-wider text-sidebar-foreground/60`.
- Active row: `bg-sidebar-accent` + left indicator using `bg-sidebar-primary`.
- Collapsible groups keep the active branch open.
- When collapsed, keep icon rail (`w-14`) — never fully hide.

## 3. Top Navigation

- Height `h-14`, `border-b`, `bg-card`.
- Global search opens the command palette (`⌘/Ctrl+K`).
- Notification bell shows unread badge using `bg-destructive`.
- Company/branch switchers use shadcn `Select` — same width, aligned right of search.

## 4. Dashboard

- KPI cards: `Card` with `text-sm text-muted-foreground` label, `text-3xl font-semibold tabular-nums` value, trend chip using `bg-success/10 text-success` or `bg-destructive/10 text-destructive`.
- Charts: use the `--chart-1..5` palette exclusively; legends `text-xs text-muted-foreground`.
- Alerts panel: list rows with status dot (`bg-warning`, `bg-destructive`, `bg-info`).

## 5. Tables

```tsx
<Table>
  <TableHeader className="sticky top-0 bg-muted/60 backdrop-blur">
    <TableRow>
      <TableHead>Doc #</TableHead>
      <TableHead className="text-right">Amount</TableHead>
      <TableHead>Status</TableHead>
      <TableHead className="w-10" />
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow className="hover:bg-muted/40">
      <TableCell className="font-medium">JV-1024</TableCell>
      <TableCell className="text-right tabular-nums">12,450.00</TableCell>
      <TableCell><StatusBadge value="posted" /></TableCell>
      <TableCell><RowActions /></TableCell>
    </TableRow>
  </TableBody>
</Table>
```

- Numeric cells: `text-right tabular-nums`.
- Filter/sort controls above the table in a `DataToolbar`.
- Empty state: centered icon + one-line explanation + primary CTA.

## 6. Forms

- Wrap in `<form className="space-y-8">` with `FormSection` blocks:
  - Section title `text-sm font-semibold`, description `text-xs text-muted-foreground`.
- Two-column grid on `md+`: `grid grid-cols-1 md:grid-cols-2 gap-4`.
- Labels always visible (no placeholder-as-label).
- Validation errors inline, `text-destructive text-xs mt-1`.
- Sticky footer with `Cancel` (ghost) + `Save` (primary).

## 7. Buttons

| Variant | Use |
|---------|-----|
| `default` | Primary action per screen (one only) |
| `secondary` | Alternate action |
| `outline` | Neutral / filter chips |
| `ghost` | In-table row actions, toolbar |
| `destructive` | Delete, cancel doc |

- Loading: swap label for `<Loader2 className="animate-spin" />` + text.
- Icon-only: `size="icon"` with `aria-label`, min 44×44 on mobile via `min-h-11 min-w-11`.

## 8. Status Badges

```tsx
const map = {
  draft:     "bg-info/10 text-info border-info/20",
  pending:   "bg-warning/10 text-warning border-warning/20",
  approved:  "bg-success/10 text-success border-success/20",
  posted:    "bg-success/15 text-success border-success/30",
  paid:      "bg-brand-emerald/10 text-brand-emerald border-brand-emerald/20",
  cancelled: "bg-muted text-muted-foreground border-border",
  overdue:   "bg-destructive/10 text-destructive border-destructive/20",
  active:    "bg-success/10 text-success border-success/20",
  inactive:  "bg-muted text-muted-foreground border-border",
};
```

Use consistently across all modules.

## 9. Dialogs, Popovers, Tooltips

- shadcn Radix primitives only.
- Dialog widths: `sm:max-w-md` (confirm), `sm:max-w-2xl` (form), `sm:max-w-5xl` (data).
- Tooltips: single sentence, `text-xs`.

## 10. Responsive

- Breakpoints: `sm 640 • md 768 • lg 1024 • xl 1280`.
- Sidebar collapses to sheet under `md`.
- Tables become card lists under `md` where practical.
- Use `h-dvh` (not `h-screen`) for full-height mobile layouts.

## 11. Accessibility Checklist

- All interactive elements reachable via keyboard.
- Focus ring visible (`focus-visible:ring-2 ring-ring`).
- Icon-only controls carry `aria-label`.
- Color never the sole signal (status uses icon or label too).
- Contrast: rely on tokens — do not use arbitrary `text-gray-*`.

## 12. Anti-Patterns

❌ Hard-coded hex or `text-white`/`bg-black`
❌ Mixed icon libraries
❌ Multiple primary buttons per screen
❌ Placeholder text used as label
❌ Custom modals bypassing Radix
❌ Non-token shadows or radii
