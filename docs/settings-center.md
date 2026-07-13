# Settings Center (v1.9.9)

The Enterprise Settings & Configuration Center is a unified administration
surface for every configurable aspect of HesabYaar ERP. It ships as an
**additive** layer — no certified accounting, posting, workflow, or API
behaviour is modified.

## Location

- Dashboard: `/administration/settings`
- Category: `/administration/settings/$category`

## Categories

| Group | Categories |
|-------|------------|
| Organization | General, Company, Branches, Localization |
| People & Access | Users, Roles & Permissions |
| Security | Security, Authentication, Audit |
| Operations | Notifications, Offline, Synchronization, Backup, Storage, Workflow |
| Platform | License (read-only), Release Management (read-only) |
| Experience | Appearance |

## Behaviour

- All editable state persists to `localStorage` under `hesabyaar.settings.v1.*`.
- Every save calls `audit.capture({ module: "administration", action: "settings-changed" })`.
- Owner is a locked role; System Administrator has full but configurable access.
- Categories that map onto certified modules (Notifications, Offline, Sync,
  Backup, Workflow, License, Authentication, Release) surface a **Reference
  Panel** deep-linking to the certified module — no duplication of state.

## Search

The dashboard exposes global search across category title, tagline and slug.

## Reset

Each category has a **Reset defaults** action that clears the stored value and
emits a `warning`-severity audit event.
