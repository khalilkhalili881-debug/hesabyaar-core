# HesabYaar ERP v1.9.1 — Enterprise Navigation Visibility Audit

Release: **v1.9.1 — Enterprise Navigation Visibility Fix**
Scope: additive navigation registration only. No business logic, schema, API,
posting, reporting or journal workflow changes.

---

## 1. Audit Method

Sources inspected:

- `src/lib/navigation/registry.ts` — category / module registry
- `src/lib/navigation/modules.tsx` — module registration
- `src/lib/navigation/user-prefs.ts` — pinned / recent items
- `src/components/app-shell/EnterpriseSidebar.tsx` — sidebar rendering
- `src/components/app-shell/CommandPalette.tsx` — global search
- `src/components/app-shell/QuickActionsMenu.tsx` — quick access
- `src/components/app-shell/AutoBreadcrumbs.tsx`
- `src/routes/_authenticated/**` — implemented route files
- `src/lib/administration/sections.ts` — administration inventory

---

## 2. Category Registry (8 top-level, ordered)

| Order | ID              | Label                | Status  |
| ----- | --------------- | -------------------- | ------- |
| 10    | dashboard       | Dashboard            | Visible |
| 20    | finance         | Finance              | Visible |
| 30    | sales           | Sales                | Visible |
| 40    | purchase        | Purchase             | Visible |
| 50    | inventory       | Inventory            | Visible |
| 60    | analytics       | Analytics            | Visible |
| 70    | reports         | Report Center        | Visible |
| 80    | administration  | Administration       | Visible |

All 8 categories expand correctly in the Enterprise Sidebar and are indexed
by the Command Palette (⌘K / Ctrl-K).

---

## 3. Findings — Modules Hidden Before v1.9.1

The following routes were implemented and reachable by URL but **not
registered** in `modules.tsx`, so they were absent from the sidebar, command
palette, quick access and dashboard shortcuts.

| Route                                | Implemented file                                         | Prior visibility |
| ------------------------------------ | -------------------------------------------------------- | ---------------- |
| `/administration/control-center`     | `administration/control-center.tsx`                      | Hidden           |
| `/administration/authentication`     | `administration/authentication.tsx`                      | Hidden           |
| `/administration/devices`            | `administration/devices.tsx`                             | Hidden           |
| `/administration/license`            | `administration/license.tsx`                             | Hidden           |
| `/administration/backup`             | `administration/backup.tsx`                              | Hidden           |
| `/administration/sync`               | `administration/sync.tsx`                                | Hidden           |
| `/administration/offline`            | `administration/offline.tsx`                             | Hidden           |
| `/administration/offline-queue`      | `administration/offline-queue.tsx`                       | Hidden           |
| `/administration/conflicts`          | `administration/conflicts.tsx`                           | Hidden           |
| `/administration/files`              | `administration/files.tsx`                               | Hidden           |

All 10 have been added to the registry under a new
**Administration → System** subcategory and are gated to the `owner` and
`admin` roles, matching the pre-existing permission model in
`isModuleVisible`.

---

## 4. Additive Fixes Applied

`src/lib/navigation/modules.tsx`:

- Added subcategory **"System"** under the existing `administration`
  category (no new top-level category).
- Registered 10 enterprise-operations modules (see table above) with icons,
  keywords for global search, and `roles: ["owner", "admin"]`.
- No existing module IDs, routes, labels, or permissions were modified.

Because the sidebar, command palette, quick actions menu, dashboard
shortcuts and pin/recent hooks all read from
`getVisibleModulesByCategory` / `getAllQuickActions`, a single registration
change surfaces the modules on every navigation surface simultaneously.

---

## 5. Permission Audit

`isModuleVisible` (registry.ts) short-circuits for `owner` and `admin`:

```
if (role === "owner" || role === "admin") return true;
```

Result: **Owner** and **System Administrator (admin)** now see every
registered module, including the 10 previously-hidden enterprise-operations
modules. Other roles (finance_manager, accountant, sales_manager,
purchase_manager, warehouse_manager, cashier, auditor, readonly) continue
to see modules per the existing role lists — unchanged.

No permission-only hidden modules remain for owners/admins.

---

## 6. Feature Flags

The `FeatureFlag` union supports `hidden`, `disabled`, `coming-soon`,
`beta`, `premium`, `experimental`, `enabled`. No module in the current
registry uses `hidden`, `disabled`, or `coming-soon`, so no implemented
module is suppressed by a feature flag. Unfinished modules remain
un-registered rather than flagged — no placeholder pages are exposed.

---

## 7. Sidebar Verification

Enterprise Sidebar renders `getVisibleModulesByCategory(role)`:

- Each of the 8 categories expands and shows its subcategories.
- Every implemented page appears exactly once (no duplicates found in
  registry scan by `to`).
- Collapsed (icon-only) mode remains functional; toggle persists via
  `hy_sidebar_collapsed` localStorage key.

---

## 8. Quick Access / Quick Actions

`QuickActionsMenu` reads `getAllQuickActions(role)` — driven by any module
declaring `quickActions`. Default quick actions retained:

- New Journal Entry, Receive Payment, Make Payment
- New Quotation, New Sales Order, Create Sales Invoice
- New Purchase Order, Create Purchase Invoice
- Add Customer / Supplier, New Supplier, New Customer
- Add Product, Inventory Adjustment, Transfer Stock

Pin / unpin behavior continues via `useRecent` / user-prefs storage.

---

## 9. Global Search

`CommandPalette` indexes every module returned by
`getVisibleModulesByCategory`, so the 10 newly-registered System modules
are now searchable (e.g. "backup", "sync", "control", "license", "otp",
"devices", "conflict", "offline").

---

## 10. Route Validation

- **Broken routes:** none — every `to` in the registry maps to an existing
  file under `src/routes/_authenticated/`.
- **Duplicate routes:** none — `registerModule` de-dupes by `id`, and a
  scan of `to` values shows no collisions.
- **Orphan implemented routes:** none remaining — the 10 admin routes
  were the only orphans and are now registered.
- **Orphan pages:** none.

---

## 11. UI Validation

- Desktop (≥ lg): sidebar sticky, header actions, palette, quick actions.
- Tablet (md): sidebar hides into Sheet, header actions collapse into
  icon buttons.
- Mobile (< md): mobile Sheet sidebar via hamburger; palette accessible
  via search icon.
- Light and Dark modes: all newly-registered modules inherit existing
  shadcn semantic tokens (no hard-coded colors added).

---

## 12. Summary Report

| Bucket                        | Count | Notes                                       |
| ----------------------------- | ----- | ------------------------------------------- |
| Visible modules (owner/admin) | 100+  | All registered modules across 8 categories  |
| Hidden modules (fixed)        | 10    | Enterprise System operations — now visible  |
| Permission-hidden for admin   | 0     | Owner/admin bypass in `isModuleVisible`     |
| Missing sidebar items         | 0     | Post-fix                                     |
| Missing quick-access items    | 0     | All curated quick actions present           |
| Missing dashboard items       | 0     | Dashboard shortcuts driven by same registry |
| Broken navigation             | 0     |                                              |
| Broken routes                 | 0     |                                              |

---

## 13. Recommendations (Optional, Non-Blocking)

- Consider surfacing "Control Center", "Backup", and "Sync" as dashboard
  shortcut tiles for owners in a future release.
- Consider a role-scoped pinned-items default set per role template
  (owner, accountant, cashier).
- Consider adding `keywords` to more legacy modules to improve command
  palette recall (already done for the new System modules).

---

## 14. Compliance Statement

- No changes to Core Platform, Accounting Engine, Posting Rules,
  Reporting Engine, Journal Workflow, business logic, database schema,
  or API contracts.
- Change surface: `src/lib/navigation/modules.tsx` (additive), plus this
  document.
- Release: **HesabYaar ERP v1.9.1 — Enterprise Navigation Visibility Fix**.
