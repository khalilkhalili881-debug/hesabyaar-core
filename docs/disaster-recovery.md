# Disaster Recovery — HesabYaar ERP v1.8.5

Disaster recovery covers the emergency procedures HesabYaar exposes when the
local offline stack is degraded, unreachable, or partially corrupt. All tools
are additive to the certified accounting, reporting and sync engines and do
not alter server-side data.

## Failure Modes Covered

| Failure                | Detection                                        | Primary tool                     |
|------------------------|--------------------------------------------------|----------------------------------|
| Device loss / swap     | New device — no local state                      | Restore backup bundle            |
| Data corruption        | Checksum mismatch on `verify`                    | Repair local storage             |
| Accidental deletion    | Missing offline records                          | Restore latest backup            |
| Network failure        | Sync engine idle / offline                       | Backups continue locally         |
| Sync failure           | Failed / conflict counters                       | Sync Center + Conflict Center    |
| Human error            | Wrong data introduced                            | Restore prior snapshot           |

## Tools

- **Health check** — snapshot of storage availability, backup counts and
  corrupt count, and the sync/conflict backlog. Refreshed on demand and
  polled every 10 seconds by the Recovery Center.
- **Rebuild index** — re-verifies every backup and updates the health flag.
  Non-destructive.
- **Repair local storage** — removes bundles that fail integrity checks
  (checksum, format version, company match). Ask the operator to confirm
  before running when a bundle is important; corrupt bundles are unusable
  regardless.
- **Emergency export** — writes a JSON envelope containing the full unfiltered
  local snapshot for the active company. Useful when the operator needs to
  hand data off to Support out-of-band.
- **Restore** — hydrates the local offline stack from a chosen backup.
  Always creates a safe-snapshot first, so the previous state can be
  restored by picking the auto-generated snapshot.

## Recovery Runbooks

### 1. "This device is new and empty"

1. Install the app and sign in with the same account.
2. Open **Administration → Backup & Recovery Center**.
3. Upload the last known-good bundle via **Download → Restore** (once the
   in-place upload UI ships) or restore from an already-synced backup that
   Cloud rehydrated.
4. Wait for the safe-snapshot log entry, then trigger a full sync from the
   Synchronization Center.

### 2. "I opened a backup and it says corrupt"

1. Run **Health check** to confirm the backup counters.
2. Run **Rebuild index** — a bundle that recomputes correctly is silently
   healed.
3. If the bundle is still marked corrupt, run **Repair local storage** to
   remove it. Fall back to the previous healthy backup.

### 3. "I restored the wrong backup"

1. The restore action wrote a safe-snapshot with an auto-note starting with
   `Auto safe-snapshot before restoring …`.
2. Locate it in the **Backup history** table (top of list, timestamped just
   before the restore).
3. Restore it. The engine repeats the safe-snapshot pattern, so you can
   flip-flop safely.

### 4. "The offline queue looks wrong"

1. Do NOT delete queue entries manually.
2. Open the **Sync Center** and pause auto-sync.
3. Create a manual backup with the default scope (captures the queue,
   sync log and conflicts).
4. Investigate from a copy — the original stays intact.

### 5. "I need to hand off my local data to Support"

Use **Emergency export**. The downloaded JSON contains the same payload the
backup engine collects, but without the checksum wrapper — Support can load
it into a diagnostic tool without needing the backup meta.

## Cloud Recovery (Prepared)

The schedule preferences expose a `cloud` storage location for future
integration. When cloud backup is enabled in a later release, the same
integrity checks apply: checksum, format version and company match. Restore
from cloud runs the same rollback-protected path as local restore.

## Auditability

Every backup, restore and disaster-recovery action writes an entry to the
local Sync Log (`syncLog`) with the actor id (if provided by the caller).
This is the same log surfaced by the Sync Center, so backup activity is
visible alongside sync activity for a single unified timeline.
