# Enterprise Control Center — HesabYaar ERP v1.8.9

Unified operational dashboard at **Administration → Enterprise Control
Center** (`/administration/control-center`). Additive layer: no certified
business logic (accounting, reporting, journals, posting) is affected.

## Sections

1. **System Overview** — Application, Database, Storage, Sync, Backup,
   License, Security, Last Health Check.
2. **Offline Status** — mode, local storage size, pending transactions and
   files, last local activity.
3. **Synchronization Status** — pending / successful / failed / conflicts /
   queue size / last sync.
4. **Backup Health** — backup count, corrupt count, recovery readiness,
   last backup timestamp.
5. **Storage Health** — file storage stats and availability.
6. **Security Status** — devices, trusted / revoked counts, recent auth
   events, last event.
7. **License Status** — plan, status, days to expiry, grace remaining,
   installations, active users.
8. **Device Activity** — quick pointer to Device Management.

Plus:

* **Operational Alerts** — derived from the snapshot (backup, sync,
  license, storage, security, conflicts).
* **Role Permissions** — presentation of Owner, System Administrator,
  Administrator, Manager, Custom Role.
* **Search & Filter** — unified search across logs, transactions, devices,
  backups, sync records and security events.

## Data flow

`src/lib/administration/control-center.ts` exposes `collectSnapshot`,
`deriveNotifications` and `unifiedSearch`. Each function is read-only and
composes existing offline / sync / backup / license / auth stores. The
route component simply renders the snapshot and forwards user actions to
the specialised administration pages.
