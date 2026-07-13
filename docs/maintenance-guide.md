# HesabYaar ERP — Maintenance Guide (v1.5.0)

Operational reference for keeping HesabYaar healthy in production. Complements `docs/production-operations.md` (what to monitor) with the concrete recurring tasks.

---

## 1. Daily Tasks (≤ 10 min)

- Scan error feed and server function logs for new patterns.
- Check overnight batch/journal posting for failures (`journal_entries.status = 'rejected'`).
- Confirm no queued auth or transactional emails are stuck (if email is enabled).
- Skim auth failures for brute-force patterns.

## 2. Weekly Tasks (≤ 45 min)

- Review the slow-query top 10 (`pg_stat_statements`); log any query above 500 ms mean.
- Verify dashboard and report latency against §4 guardrails in `production-operations.md`.
- Review the User Feedback Log for new entries and reassign priorities.
- Skim `audit_trail` for anomalous privileged actions.

## 3. Monthly Tasks

- Run the six data-quality checks in `production-operations.md` §6. Record pass/fail.
- Review growth of top transactional tables (`journal_entry_lines`, `stock_transaction_lines`, `audit_trail`). Note against partitioning threshold (~5M rows).
- Rotate any short-lived operator credentials.
- Regenerate a fresh export of critical reference tables (Chart of Accounts, Tax Groups, Payment Methods) and archive.

## 4. Quarterly Tasks

- DR restore drill: restore a scratch copy from managed backup; reconcile against production totals.
- Full security review: RLS coverage, role permissions, RPC grants, `has_role` usage.
- Capacity plan: 90-day storage and query trend; forecast next quarter.
- Recertification review of any accumulated hot-fixes touching (or wrapping) certified surfaces.

## 5. Backup Procedures

- **Managed backups:** provided by Lovable Cloud (Postgres point-in-time).
- **Confirm retention** matches business RPO (typical: 7–30 days).
- **Per-table export:** use exec DB access to `COPY (SELECT ...) TO STDOUT WITH CSV HEADER` and write to `/mnt/documents/`.
- **Full export:** Cloud → Advanced settings → Export data.

## 6. Recovery Procedures

1. Identify the incident scope (single table vs full DB).
2. If single table with recent corruption:
   - Take a table snapshot via CSV export.
   - Apply a targeted, additive migration to restore rows (never overwrite `id`, `created_at`).
   - Reconcile counts and financial totals.
3. If full DB corruption:
   - Trigger point-in-time restore from Cloud managed backup.
   - Freeze writes during restore.
   - Reconcile the last posted period; re-run data-quality checks §6.
4. Post-incident: file a Critical bug record and a post-mortem.

## 7. Data Retention Recommendations

| Data | Retention | Notes |
| --- | --- | --- |
| Journal entries & lines | Statutory (typically 7–10 y) | Never delete; archive by fiscal year |
| Trade documents | Statutory | Same as above |
| Inventory transactions | 7 y minimum | Required for audit trail |
| `audit_trail` | 12 m hot, then archive | Ship to cold storage |
| Auth/session logs | 6 m | Rotate; do not log tokens |
| Feedback log | Indefinite | Product history |

## 8. Operational Checklist (Copy per Shift)

```
[ ] Errors reviewed
[ ] Failed journals / trade docs investigated
[ ] Auth failures normal
[ ] Backup status green
[ ] Slow-query watch
[ ] User feedback queue triaged
[ ] Open Critical bugs: 0
[ ] Notes for handover:
```

## 9. Change Management

- Additive only. No edits to certified modules.
- Every change requires: description, impact, verification, regression check (see `bug-tracking-process.md`).
- Frontend changes require **Publish → Update** to go live; backend deploys automatically.
- Migration files are immutable once applied; write a new migration to change schema.

## 10. Escalation

| Situation | Action |
| --- | --- |
| Accounting imbalance detected | Critical bug + freeze posting for affected company |
| RLS/permission leak suspected | Critical bug + rotate keys + audit access |
| Data loss suspected | Initiate recovery §6 |
| Sustained performance breach | High bug + capacity plan review |
| Repeated user complaint (≥ 3) | Add to Feedback Log; monthly prioritization |
