# Recovery Procedures — HesabYaar ERP v1.8.5

Step-by-step procedures for administrators recovering from specific failure
scenarios. Pair with `disaster-recovery.md` (concepts) and
`backup-user-guide.md` (interface reference).

All procedures operate on the local offline stack and never mutate certified
server tables.

## Prerequisites

- The active company matches the tenant you are recovering.
- You hold **Owner**, **System Administrator**, or **Backup Administrator**
  permissions.
- You have at least one healthy backup, OR access to a downloaded bundle.

## Procedure A — Restore latest healthy backup

1. Open **Administration → Backup & Recovery Center**.
2. Run **Health check** in the Disaster recovery panel to confirm the
   backlog and the freshest healthy bundle.
3. In **Backup history**, click **Verify** on the top healthy row.
4. Wait for the "Backup verified" toast. The badge stays `healthy`.
5. Click **Restore** on the same row.
6. Confirm. The engine writes an auto safe-snapshot, then hydrates the
   selected bundle.
7. Read the toast — it lists the number of restored records and the
   safe-snapshot id.
8. Open **Synchronization Center**, click **Sync now** (if online).

## Procedure B — Restore an older backup

1. Follow Procedure A steps 1–3 but pick the row you want.
2. If the row is not healthy, first run **Rebuild index**; if it heals, use
   it. Otherwise pick a different bundle.
3. Complete steps 5–8 of Procedure A.

## Procedure C — Roll back a restore

1. Immediately after a restore, note the safe-snapshot id from the toast
   (also visible as a top row with note "Auto safe-snapshot before restoring
   …").
2. Click **Restore** on that row.
3. Confirm — the previous state is reinstated. The engine writes another
   auto safe-snapshot, so you can toggle back if needed.

## Procedure D — Recover from local corruption

Symptoms: multiple bundles marked `corrupt`; verify dialogs report checksum
or format failure.

1. Run **Health check**. Note the corrupt count.
2. Run **Rebuild index**. Bundles that re-verify are healed.
3. If corrupt bundles remain, run **Repair local storage** to remove them.
4. Create a fresh backup with the default scope.
5. If the local offline stack itself is compromised, run **Emergency export**
   first to preserve the current state.

## Procedure E — Emergency handoff to Support

1. Run **Health check** and take a screenshot.
2. Run **Emergency export** — download the JSON envelope.
3. Provide the file and the screenshot to Support through your normal
   channel. Do not share credentials.

## Procedure F — Onboard a replacement device

1. Sign in on the new device with the same account.
2. On the old device (if reachable), download the most recent healthy
   bundle.
3. On the new device, open **Backup & Recovery Center** and use **Restore**
   with the bundle imported through the file picker (upload UI will land in
   a follow-up release; until then, restore from any bundle that Cloud
   already re-hydrated on the new device).
4. Open **Synchronization Center**, confirm the queue and conflict counts
   match expectations, then trigger **Sync now**.

## Procedure G — Recover unsynchronised work

If a restore returns you to a state where the offline queue still has
`pending` items:

1. Open the **Sync Center**.
2. Click **Retry failed** to requeue any failed items.
3. If items remain in `conflict`, open the **Conflict Resolution Center**
   and resolve each with the appropriate strategy (Keep local / Keep server
   / Merge / Manual / Administrator).
4. Confirm the safe-snapshot is still available in the Backup Center in case
   you need to revert.

## Procedure H — Verify backup integrity in bulk

1. Open **Backup & Recovery Center**.
2. Run **Rebuild index**. The toast reports `healed/scanned` counts.
3. If the two numbers differ, note which bundles remain corrupt and follow
   Procedure D.

## Verification checklist after any recovery

- Backup count and last-backup time are current.
- Sync Center shows no unexplained pending items.
- Conflict Center backlog is unchanged or resolved.
- A fresh manual backup completes successfully.
- Accounting, reporting and journal workflows behave normally — recovery
  never modifies them, but confirm the UI still opens each certified
  module.
