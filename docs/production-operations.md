# HesabYaar ERP — Production Operations (v1.5.0)

**Release:** HesabYaar ERP v1.5.0 — Production Stabilization & Operations
**Scope:** Documentation, monitoring framework, and operational procedures only. No changes to certified modules, business logic, or database architecture.

---

## 1. Purpose

Sustain HesabYaar in continuous, real business operation after go-live. This document is the operator's day-to-day reference: what to monitor, how to triage, and where to look when something is wrong.

## 2. Operational Review Cadence

| Cadence | Review | Owner |
| --- | --- | --- |
| Daily | Error feed, failed transactions, auth failures, queue backlog | Ops on-call |
| Weekly | Slow-query top 10, dashboard latency, RLS/permission logs | Ops + Eng |
| Monthly | Data-quality checks (§6), backup restore drill sample | Ops + DBA |
| Quarterly | Full DR rehearsal, security review, capacity plan | Eng lead |

## 3. Monitoring Signals

| Signal | Source | Threshold |
| --- | --- | --- |
| Application errors | Client error capture + server function logs | Any critical; > 1% error rate/day |
| Failed transactions | `journal_entries` status = `rejected/cancelled`, `trade_status_history` | Investigate any unexpected spike |
| Failed API calls | Server function logs | > 0.5% 5xx over 1 h |
| Slow pages | Preview/perf metrics; `pg_stat_statements` | Dashboard > 2 s; report > 3 s |
| Database errors | Cloud → Backend logs | Any RLS denial pattern |
| Permission issues | Auth logs + `has_role` denials | Any cross-company access attempt |
| UX friction | User feedback log (`docs/user-feedback-log.md`) | Any repeat report ≥ 3 users |

## 4. Performance Guardrails

Certified targets (v1.4.0). Re-measure monthly:

- Dashboard load: < 1.5 s
- Report generation (TB/P&L/BS): < 2.0 s
- Global search (⌘K): < 200 ms
- Server function p95: < 500 ms

Optimize only when a measurable regression exceeds the target for two consecutive weekly reviews. Optimization must be additive (index, cache, pagination) — never a rewrite of certified logic.

## 5. Security Monitoring

Confirm no regression across:

- Authentication (email/password + Google)
- Authorization via `has_role()`
- RLS on all `public` tables
- Company and branch isolation
- RPC `SECURITY DEFINER` with locked `search_path`, revoked from `PUBLIC`/`anon`

Trigger an incident review if any denial pattern indicates cross-tenant access attempts.

## 6. Data-Quality Checks

Run monthly as read-only queries; record results in the maintenance log.

1. No duplicate voucher numbers per series/company.
2. No orphan trade lines (invoice/order/GRN lines without a header).
3. Trial balance Dr = Cr for every posted period.
4. Inventory balances = sum of stock transaction lines per warehouse/product.
5. AR/AP ledger equals sum of open invoices minus applied receipts/payments.
6. No `user_roles` row without a matching `auth.users` row.

Any mismatch is a **Critical** bug (see `bug-tracking-process.md`).

## 7. Backup & Recovery

- **Backups:** managed by Lovable Cloud (Postgres point-in-time).
- **Retention:** confirm the configured window matches business RPO.
- **Restore drill:** quarterly. Restore a specific table via Cloud → Advanced → Export data into a scratch schema, then reconcile row counts and a sample of financial totals against production.
- **Export procedure:** Cloud → Advanced settings → Export data (full export). Per-table CSV via the exec DB access for targeted queries.
- **Do not** attempt manual `pg_dump`; not available on Lovable Cloud.

## 8. Deployment & Change Control

- Frontend changes go live only after clicking **Publish → Update** in the editor.
- Backend (server functions, migrations) deploys automatically on save.
- All changes remain additive; no edits to certified modules without a re-certification cycle.
- Every change ships with: description, impact, verification steps (see `bug-tracking-process.md`).

## 9. Incident Response

1. **Detect** — alert or user report reaches on-call.
2. **Classify** — severity per `bug-tracking-process.md`.
3. **Contain** — for Critical, restrict affected surface (feature flag, route removal, or role gate) before code fix.
4. **Fix** — minimal, additive, verified.
5. **Verify** — reproduce → fix → reproduce fails.
6. **Communicate** — update the bug log and, if user-facing, the user feedback log.
7. **Post-mortem** — Critical/High only, within 5 business days.

## 10. Environment Configuration

- `VITE_*` — public, safe in client bundle.
- `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` — server only.
- Service-role key — never referenced in client-reachable code; only inside `.server.ts` helpers via `await import(...)` in handlers.
- Custom domain and email sender domain to be verified as part of launch checklist (see `docs/go-live-certification.md`).

## 11. Housekeeping

- Monitor table growth on `journal_entry_lines`, `stock_transaction_lines`, `audit_trail`. Plan partitioning beyond ~5M rows.
- Nightly `VACUUM ANALYZE` on the top transactional tables (managed by Postgres autovacuum; verify it is running).
- Rotate any client-issued secrets on schedule; verify no service-role key ever leaves the server.

## 12. Success Criteria

The system is considered operationally healthy when:

- No Critical bugs open.
- Weekly data-quality checks pass 100%.
- Performance guardrails met.
- No security regressions.
- User feedback trend is stable or improving.
