# Backup User Guide — HesabYaar ERP v1.8.5

This is the operator-facing guide for the **Administration → Backup &
Recovery Center**. It is written for owners, system administrators, and
backup administrators.

## Who can use it

Backup and restore controls are gated behind the Administration Center
permissions. Roles that see the menu entry:

- **Owner** — full access.
- **System Administrator** — full access.
- **Backup Administrator** — full access.

Other roles do not see the Center.

## Header

- **Online / Offline** — indicates whether cloud targets could be used.
  Local backup and restore work regardless.
- **Backups / Storage used / Corrupt / Next backup** — headline stats
  covering the local backup catalogue and the automatic schedule.

## Create a backup

1. Open **Administration → Backup & Recovery Center**.
2. Optional: add a note (for example, "Before end-of-month close").
3. Choose the **Scope** — everything is included by default; deselect items
   you know are safe to omit.
4. Click **Create backup now**.
5. A toast confirms the backup id and size. The list updates immediately.

Every manual backup also applies the current retention policy, so older
bundles are pruned automatically.

## Automatic schedule

- **Enable automatic backups** — toggles the scheduler on/off.
- **Frequency** — daily, weekly, monthly, custom, off.
- **Storage location** — local (default), cloud (coming soon), or download.
- **Keep last N** — the retention cap by count.
- **Max age (days)** — retention cap by age.

The next-run hint under the scheduler describes the current setup in plain
language.

## Backup history

Each row shows:

- Backup id (short) and note.
- Creation timestamp.
- Type (manual / scheduled) and storage location.
- Size and checksum.
- Health badge (healthy / warning / corrupt / unknown).

Row actions:

- **Verify** — recomputes the checksum and cross-checks format and company.
  Opens a dialog with the entity breakdown.
- **Download** — exports the bundle as a JSON file for archival.
- **Restore** — opens the restore confirmation dialog.
- **Delete** — removes the bundle permanently.

## Restoring a backup

1. Pick a bundle and click **Restore**.
2. Confirm in the dialog. The engine first captures a safe snapshot of the
   current state (visible at the top of the history list) and then applies
   the selected bundle.
3. Toast reports how many records were restored and the safe-snapshot id.
4. If anything looks wrong, restore the safe snapshot to roll back.

Restore refuses to run if the bundle fails integrity checks.

## Downloading and archiving

The downloaded JSON envelope contains:

```json
{
  "product": "HesabYaar",
  "release": "v1.8.5",
  "exportedAt": "…",
  "meta": { … },
  "payload": { … }
}
```

You can store it in your organisation's document management system. Keep
copies of at least the two most recent bundles off-device.

## Disaster recovery panel

Four one-click tools:

- **Health check** — refreshes the stack health matrix (storage, backups,
  sync backlog, conflicts, last backup, last sync).
- **Rebuild index** — re-verifies every bundle and heals health flags.
- **Repair local storage** — removes bundles that failed integrity.
- **Emergency export** — downloads an unfiltered copy of the current local
  snapshot for the active company.

## Best practices

- Create a backup before every end-of-month close and before importing large
  datasets.
- Turn on the daily automatic schedule with `keepLastN = 20` in offices with
  regular use.
- Download the latest bundle to a shared drive weekly until cloud backup is
  connected.
- After a restore, verify the Sync Center backlog and, if necessary, trigger
  a manual sync.
- If a bundle shows as `corrupt`, do not attempt to restore from it. Repair
  the local storage and use the previous healthy bundle.

## What backup does NOT change

- Certified accounting entries on the server.
- Reporting engine output.
- Journal workflow, posting rules, or any business logic.
- API contracts.

The backup engine is a strictly additive layer around the local offline
stack.
