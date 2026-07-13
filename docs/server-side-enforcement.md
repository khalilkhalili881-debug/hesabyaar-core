# Server-Side Retention & Archive Enforcement (v2.0.3)

Additive layer on top of the v2.0.0 Data Governance Center. All existing
client-side governance behaviour is preserved; this release introduces a
database-enforced source of truth for retention policies, archive log and
compliance events.

## Scope

Strictly additive. No certified table, function, RLS policy, migration
or business flow is modified. The three new tables and four new functions
live alongside existing schema.

## Database surface

| Table | Purpose |
| --- | --- |
| `governance_retention_policies` | Per-company retention policy per module and scope. Guarded by `governance_policy_guard` trigger which calls `governance_validate_policy`. |
| `governance_archive_entries` | Archive log for non-financial records. Inserted only via `governance_archive_record` RPC. |
| `governance_events` | Enforcement event log (policy changes, archive attempts, restores, blocked operations). |

### Functions

- `governance_validate_policy(module, retention, unit, auto_cleanup, legal_hold, financial_protected)`
  Raises when auto-cleanup is enabled on a financial module (`transactions`,
  `documents`, `audit`) or while a legal hold is active.
- `governance_archive_record(company, module, record_id, record_label, reason, protected)`
  Refuses financial or protected records. Writes both an archive row and an
  event row. Requires `owner` / `admin` role.
- `governance_restore_archive(archive_id)`
  Marks an entry as restored and logs an event.
- `governance_log_event(company, module, action, detail, ok, severity)`
  Appends an enforcement event.

All RPCs are `SECURITY DEFINER`, `search_path = public`, and revoked from
`anon`. Only signed-in members with the right role can invoke them; RLS
scopes reads to their own company.

## Compliance invariants

- Financial modules (`transactions`, `documents`, `audit`) can **never** be
  archived through the governance layer.
- Auto-cleanup and legal hold are mutually exclusive.
- Financial-protected policies always force `auto_cleanup = false` at the
  trigger level, regardless of client input.
- Every attempted archive on a protected record produces a `critical` event.

## UI surface

New page: `Administration → Data Governance & Compliance → Server-Side Enforcement`
(`/administration/governance-server`). Provides:

- Health score, policy count, archived records and 30-day event totals.
- CRUD for server-persisted retention policies (owner/admin only).
- Archive form and log with restore action.
- Full enforcement event feed with severity and outcome badges.

The existing `/administration/governance` page (v2.0.0) is untouched.

## Migration guarantees

- All new tables have GRANTs to `authenticated` and `service_role`, and RLS
  policies scoped by `is_company_member` / `has_company_role`.
- Two migrations shipped together: schema + revoke of anon execute on the
  new definer functions.
- Existing linter warnings are the pre-existing baseline; this release
  does not increase warnings (61 → 58 after revoke).
