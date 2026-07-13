# Enterprise Administration Center — v1.7.2

The Administration Center is the single entry point for configuring, governing
and monitoring HesabYaar ERP. It is modeled after the administration surfaces
of SAP S/4HANA, Microsoft Dynamics 365, Oracle NetSuite and Odoo Enterprise.

## Route Map

- `/administration` — Administration Home (system snapshot + module grid).
- `/administration/$section` — Section detail with grouped settings and links
  into the certified module screens.

Sections available in v1.7.2:

| Emoji | Section | Purpose |
|-------|---------|---------|
| 🏢 | Organization | Company profile, branches, warehouses, fiscal calendar, regional. |
| 💰 | Finance & Accounting | Ledger, tax, budgets, approvals, preferences. |
| 🛒 | Sales | Numbering, pricing, discounts, customer segmentation. |
| 📦 | Purchase | Numbering, supplier segmentation, purchase controls. |
| 📋 | Inventory | Warehouses, valuation, reorder / transfer / adjustment rules. |
| 🏦 | Treasury | Cash & bank, payment methods, cheque and transfer rules. |
| 📊 | Reports | Templates, scheduling, export defaults, branding. |
| 👥 | Users & Security | Identity, RBAC, session and device governance. |
| 🔄 | Workflow & Automation | Approval chains, recurring jobs, background automation. |
| 🔔 | Notifications | Email / in-app channels, business alerts. |
| 🎨 | Appearance | Theme, sidebar, density, branding. |
| 🔌 | Integrations | Email, SMS, WhatsApp, payment gateway, API keys. |
| ⚙️ | System | Environment, license, cache, feature flags. |
| 🧩 | Feature Manager | Enable / disable / gate modules. |
| 🧩 | Plugin Manager | Plugin architecture prepared for marketplace. |
| 💾 | Backup & Maintenance | Backups, restore, import/export. |
| 📜 | Audit Center | Immutable trail of admin & business events. |
| 📖 | Documentation | Guides and architecture references. |
| ℹ️ | About | Product identity, version, license. |

## Design Principles

1. **Additive only.** No certified module was modified. Every setting either
   links to an existing certified route or is marked with a status badge
   (`Available`, `Read only`, `Beta`, `Coming soon`).
2. **Discoverable.** Every capability is visible from the Administration
   home, even those still in Coming Soon state, so administrators can plan.
3. **Consistent.** Uses the enterprise design system (v1.6.0) primitives —
   `PageContainer`, `PageHeader`, `SectionCard`, `StatCard` — for a unified
   feel across all administrative surfaces.
4. **Safe defaults.** No destructive controls, credential prompts or schema
   mutations are exposed from the hub itself. Deep controls remain in their
   original certified screens.

## Non-Goals for v1.7.2

- No business-logic changes.
- No database schema, RLS or API contract changes.
- No accounting, reporting or navigation regressions.
- Advanced RBAC/permission editors, feature toggling, plugin activation,
  audit persistence and backup scheduling are surfaced as *Coming soon*
  and reserved for the next Administration release.
