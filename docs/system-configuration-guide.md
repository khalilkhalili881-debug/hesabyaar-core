# System Configuration Guide (v1.9.9)

A tour of the Enterprise Settings & Configuration Center for administrators.

## Getting there

- Sidebar → **Administration** → **Settings Center**
- Or: `/administration/settings`

## Layout

The dashboard groups the 18 categories by:

- **Organization** — General, Company, Branches, Localization
- **People & Access** — Users, Roles & Permissions
- **Security** — Security, Authentication, Audit
- **Operations** — Notifications, Offline, Sync, Backup, Storage, Workflow
- **Platform** — License, Release Management
- **Experience** — Appearance

Each category card links to a dedicated editor page. The dashboard also
provides full-text search across all categories.

## Editing a category

1. Open the category card.
2. Edit fields — the **Save changes** button lights up when there are dirty
   values.
3. Click **Save changes** to persist locally and emit an audit event.
4. Use **Reset defaults** to clear the stored value.

## Categories with module deep-links

Categories mapped to certified modules (Authentication, Notifications,
Offline, Sync, Backup, Storage, Workflow, License, Release) show a
**Reference Panel** with an "Open module" button that jumps to the certified
management screen. This preserves a single source of truth for each domain.

## Quality checks

- ✅ Permission isolation via visual role matrix
- ✅ Every save produces an audit event
- ✅ Responsive layout down to mobile (428 px)
- ✅ No changes to accounting, reporting, journal, posting rules or APIs

## Version

Released as **HesabYaar ERP v1.9.9** — Enterprise Settings & Configuration
Center. Entry appended to `RELEASE_HISTORY` and surfaced in the About page.
