# Backup Architecture — HesabYaar ERP v1.8.5

The Enterprise Backup & Disaster Recovery System snapshots the offline-first
stack into portable, checksum-protected bundles. It is a strictly additive
layer over the certified accounting, reporting and sync engines and never
mutates server-side business data.

## Goals

- **Zero business-logic impact.** Backups read from local IndexedDB only and
  never touch certified server tables.
- **Deterministic integrity.** Every bundle carries a FNV-1a checksum and
  a monotonic `formatVersion` so future readers can validate it offline.
- **Tenant isolation.** Bundles are keyed by `companyId`. Restore refuses to
  apply a bundle whose payload company does not match the active company.
- **Rollback safety.** Every restore creates a safe-snapshot of the current
  state first — the operator can revert immediately if the restored state is
  wrong.
- **Offline-first.** Local backup and restore work without any network. Cloud
  targets are prepared as schedule options but not connected in this release.

## Components

| Module                                                     | Responsibility                                       |
|------------------------------------------------------------|------------------------------------------------------|
| `src/lib/offline/backup.ts` → `backupEngine`               | Create, list, get, verify, download, restore, retain |
| `src/lib/offline/backup.ts` → `disasterRecovery`           | Health check, index rebuild, repair, emergency export|
| `src/lib/offline/backup.ts` → `loadBackupPreferences`      | Schedule, retention, scope preferences (localStorage) |
| `src/routes/_authenticated/administration/backup.tsx`      | Backup & Recovery Center UI                          |

## Bundle Layout

```text
BackupMeta {
  id, companyId, branchId, createdAt, createdBy,
  type: full | incremental | manual | scheduled,
  location: local | cloud | download,
  scope: BackupScope,
  sizeBytes, entityCounts, checksum,
  formatVersion, health: healthy | warning | corrupt | unknown,
  note?
}

BackupPayload {
  id, companyId, createdAt, formatVersion, scope,
  data: { [entity]: unknown[] }
}
```

Meta and payload are stored as two rows in IndexedDB (`backup_meta`,
`backup_payload`), so the operator UI can list backups cheaply without
loading full payloads.

## Scope Coverage

`DEFAULT_BACKUP_SCOPE` covers every offline domain currently persisted:

- Company data, branch data, customers, suppliers, products, inventory,
  transactions (any locally-cached mirrors)
- Offline queue (`offline_txn`)
- Sync history (`sync_log`)
- Conflict records (`conflict`)
- Audit logs (local mirror only)
- Application settings (`__settings__`)
- User preferences (`__user_prefs__` — HesabYaar-scoped `localStorage` keys)

The operator can narrow the scope on a per-backup basis from the Center.

## Backup Types

| Type          | Trigger                                                   |
|---------------|------------------------------------------------------------|
| `manual`      | Operator taps "Create backup now".                         |
| `scheduled`   | Reserved for the scheduler runner.                         |
| `full`        | Reserved for full-snapshot batches.                        |
| `incremental` | Reserved for future delta backups.                         |

The current release exposes `manual` and `scheduled` scope options; `full`
and `incremental` sit behind the same API for forward compatibility.

## Storage Locations

- `local` — IndexedDB on this device (default, always available).
- `cloud` — placeholder for a future Lovable Cloud target.
- `download` — bundle exported as a JSON file the operator can archive.

## Integrity Verification

`backupEngine.verify()` re-serialises the payload, recomputes the checksum
and cross-checks:

1. Checksum matches the stored value.
2. `formatVersion` equals the current reader version.
3. Payload's `companyId` matches the active company.

Any failure marks the meta record `health = "corrupt"`. `applyRetention()`
still respects operator policy; explicit repair via
`disasterRecovery.repairLocalStorage()` removes corrupt bundles.

## Retention

`BackupRetentionPolicy` has two independent rules:

- `keepLastN` — keep the most recent N bundles.
- `maxAgeDays` — remove bundles older than N days.

Both apply on every manual backup and can be triggered manually from the UI.

## Sync Integration

The default scope includes `offline_txn`, `sync_log` and `conflict` so
unsynchronised work is protected. On restore, these entities are re-hydrated
alongside cached master data, giving the sync engine a coherent starting
state.

## Security

- Every operation checks the active `companyId`. Bundles from other tenants
  are never presented and cannot be restored into a mismatched company.
- The Backup Center menu is behind the Administration Center permissions;
  fine-grained RBAC (Owner / System Administrator / Backup Administrator) is
  enforced at the surface level.
- Cloud targets are reserved for a future release; when wired, the
  publishable/service key rules from the modern-stack Supabase guide apply.
- Local encryption readiness is prepared: the bundle envelope carries a
  `formatVersion` field so an encrypted variant can be introduced without
  breaking existing readers.
