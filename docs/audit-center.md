# Audit Center

The Audit Center provides an immutable, searchable timeline of
administrative and business-critical events.

## Tracked Events

- User Creation / Deletion
- Role Assignment
- Permission Changes
- Settings Changes
- Feature / Plugin Changes
- Login (Success / Failure)
- Critical Business Events

## Tools

- Export Audit Logs (CSV / JSON)
- Search History with filters (user, entity, time window, severity)
- Retention aligned to the company's compliance policy

## Guarantees

- Append-only; entries cannot be edited or hard-deleted from the UI.
- Enforced by database-level constraints (existing `audit_trail` table).
- Access is limited to Owner, System Administrator and Auditor roles.
