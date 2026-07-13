# HesabYaar ERP — Production Deployment Runbook

**Version:** 1.5.2
**Scope:** Step-by-step runbook for production deployments (frontend + backend).
**Audience:** Ops on-call, Release Manager, Engineering lead.
**Guardrail:** No changes to certified modules. Verified fixes and additive changes only.

---

## 0. Roles

| Role              | Responsibility                                                 |
| ----------------- | -------------------------------------------------------------- |
| Release Manager   | Owns the release, calls go/no-go, coordinates comms.           |
| Ops on-call       | Executes checklist, monitors signals, triggers rollback.       |
| Engineering lead  | Validates code, migrations, and technical readiness.           |
| Business validator| Confirms sample workflows post-deploy (sales/purchase/report). |

A deployment MUST NOT proceed without an assigned Release Manager and Ops on-call.

---

## 1. Pre-Deployment Checklist (T-24h)

Complete every item before scheduling the rollout.

### 1.1 Change scope
- [ ] Change description written (what, why, blast radius).
- [ ] Confirmed: no modification to Core Platform, Accounting Engine, Reporting Engine, Enterprise Nav.
- [ ] Change is **additive** or a **verified fix** — no destructive schema changes.
- [ ] Linked bug IDs / feedback items (per `docs/bug-tracking-process.md`).

### 1.2 Code readiness
- [ ] All PRs merged and typecheck clean (`tsgo`).
- [ ] Build succeeds locally and in preview.
- [ ] No new runtime errors in preview console for 24h.
- [ ] Security scan green (no unresolved Critical findings).

### 1.3 Data readiness
- [ ] Backup of production DB verified within last 24h.
- [ ] Restore drill result from last quarter documented (per `docs/production-operations.md` §8).
- [ ] Any new migration reviewed for: RLS enabled, GRANTs present, no destructive DDL.

### 1.4 Configuration readiness
- [ ] Environment variables inventoried (see §3).
- [ ] Secrets rotated if past rotation window.
- [ ] Connectors (email, storage) health-checked.

### 1.5 Communications
- [ ] Deployment window announced to pilot users.
- [ ] Rollback window agreed (default: 30 min post-deploy).
- [ ] Status channel open (chat / email thread).

---

## 2. Environment Setup

### 2.1 Environments

| Env        | Purpose                             | URL pattern                              |
| ---------- | ----------------------------------- | ---------------------------------------- |
| Preview    | Latest build, internal validation   | `id-preview--<project>.lovable.app`      |
| Production | Published release, live users       | `<project>.lovable.app` + custom domain  |

### 2.2 Required environment variables

Client (VITE_*):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_PROJECT_ID`

Server-only:
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- Any feature-specific secrets registered via the Secrets tool.

Validation:
- [ ] All required vars present in Production.
- [ ] No service-role key exposed to client bundle (audit `import.meta.env` usage).
- [ ] `.env` is not the source of truth for secrets — Secrets tool is.

### 2.3 Backend surface
- [ ] Supabase project healthy (auth + DB responding).
- [ ] Auth providers enabled: Email + Google (per project policy).
- [ ] All `public` tables: RLS ON, policies scoped to `auth.uid()` / role, GRANTs present.
- [ ] Storage buckets configured with correct visibility.

---

## 3. Configuration Validation

Run these read-only checks BEFORE cutover. Any failure = STOP.

### 3.1 Database
- [ ] `supabase--linter` returns no new Errors.
- [ ] `supabase--db_health` reports healthy connections and no long-running txns.
- [ ] Migrations to be applied listed and reviewed; each one is idempotent-safe.

### 3.2 Application
- [ ] Preview build loads homepage in < 2s cold.
- [ ] Auth: sign-in / sign-up / sign-out succeed on preview.
- [ ] Sample workflow smoke tests (on preview, using seeded pilot data):
  - Create sales invoice → post → appears in ledger.
  - Create purchase bill → post → appears in ledger.
  - Record receipt → allocated correctly.
  - Trial Balance balances to zero.
  - Balance Sheet balances (Assets = Liabilities + Equity).

### 3.3 Security
- [ ] `security--get_scan_results` shows no Critical findings.
- [ ] Company/branch isolation verified with a second test account.
- [ ] No new `service_role` usage in client-reachable code paths.

### 3.4 Performance guardrails (per `docs/production-operations.md`)
- [ ] Dashboard < 1.5s
- [ ] Reports < 2s (standard ranges)
- [ ] Search < 200ms
- [ ] Server-fn p95 < 500ms

If any guardrail regresses vs prior release → STOP and investigate.

---

## 4. Rollout Procedure

### 4.1 Backend changes (deploy first)

Backend (migrations, server functions, RLS policies) deploys **immediately** on save.

1. Apply migrations via the migration tool. One migration per logical change.
2. After each migration:
   - Run `supabase--linter` — must be clean.
   - Spot-check affected tables: `SELECT count(*)` and a policy probe with a non-service role.
3. Deploy any updated server functions (auto).
4. Smoke-test one authenticated server function end-to-end from preview.

**Do not proceed to frontend cutover** until backend is verified.

### 4.2 Frontend cutover

Frontend changes require an explicit publish action.

1. Confirm preview build is the intended commit.
2. Trigger publish (Publish → Update).
3. Wait ~1 min for the published URL to serve the new build.
4. Hard-refresh production URL; verify build version in footer / meta.

### 4.3 Post-deploy validation (T+0 to T+15 min)

Perform on the **production URL** with a real pilot account:

- [ ] Sign in successfully.
- [ ] Dashboard loads within guardrail.
- [ ] Create + post one sales invoice on a sandbox company.
- [ ] Open Trial Balance — balances to zero.
- [ ] Open Balance Sheet — balances.
- [ ] Open one report changed by this release (if any) — matches preview output.
- [ ] Console: no new errors.
- [ ] Network: no 4xx/5xx spikes.

### 4.4 Observation window (T+15 min to T+2 h)

- [ ] Monitor error rate — must remain flat vs 24h baseline.
- [ ] Monitor server-fn p95 latency — must remain within guardrail.
- [ ] Monitor auth failures — must remain flat.
- [ ] Watch pilot user feedback channel.

If any signal breaches for > 5 minutes → initiate rollback (§5).

---

## 5. Rollback Procedure

Rollback is a first-class option, not a failure. Use it early.

### 5.1 Decision matrix

| Symptom                                                | Action                                   |
| ------------------------------------------------------ | ---------------------------------------- |
| Frontend regression only, backend safe                 | Frontend rollback (§5.2)                 |
| Backend regression, no destructive migration           | Backend rollback (§5.3)                  |
| Destructive migration applied and data affected        | Restore from backup (§5.4) — Sev-1       |
| Auth broken for all users                              | Immediate frontend rollback + Sev-1      |
| Reports show incorrect numbers                         | Immediate rollback + Sev-1               |

### 5.2 Frontend rollback

1. Open project History.
2. Select the last known-good version (pre-deploy).
3. Revert to that version.
4. Re-publish (Publish → Update).
5. Verify production URL serves prior build.
6. Re-run §4.3 validation subset.

### 5.3 Backend rollback

Server functions and routes revert with the code revert in §5.2.

For migrations:
- Additive migrations (new table, new column nullable, new index): leave in place; they are inert to the reverted frontend.
- Behavioral migrations (policy change, function change): apply a **forward-fix** migration that restores prior behavior. Do NOT hand-edit or drop applied migrations.

### 5.4 Data restore (last resort)

Only if data integrity is compromised.

1. Declare Sev-1 incident; freeze all writes (put app in maintenance if available).
2. Identify latest clean backup timestamp.
3. Follow restore procedure in `docs/maintenance-guide.md` (single-table vs full-DB).
4. Reconcile: run data-quality checks per `docs/production-operations.md` §6.
5. Post-mortem within 5 business days per `docs/bug-tracking-process.md`.

### 5.5 Rollback verification

After rollback:
- [ ] Production URL serves prior build.
- [ ] Sign-in works.
- [ ] Trial Balance and Balance Sheet balance.
- [ ] Error rate returned to baseline.
- [ ] Pilot users notified with plain-language status.

---

## 6. Post-Deployment

### 6.1 Immediate (T+2h)
- [ ] Deployment marked complete in release log.
- [ ] Any bugs surfaced logged per `docs/bug-tracking-process.md`.
- [ ] User-visible changes summarized in release notes.

### 6.2 Next business day
- [ ] Review 24h error and latency trends.
- [ ] Confirm no data-quality regressions (§6 checks).
- [ ] Close deployment ticket.

### 6.3 If rollback occurred
- [ ] Root cause identified.
- [ ] Forward-fix planned and scheduled.
- [ ] Post-mortem drafted (per Sev level).

---

## 7. Release Log Template

```
Release: HesabYaar ERP v<x.y.z>
Date/Time: <UTC>
Release Manager: <name>
Ops on-call: <name>

Scope:
- <bullet list of changes>

Migrations applied:
- <list or "none">

Pre-deploy checks: PASS / FAIL (details)
Rollout: PASS / FAIL (details)
Post-deploy validation: PASS / FAIL (details)
Observation window: CLEAN / INCIDENT (details)

Outcome: DEPLOYED / ROLLED BACK
Follow-ups: <list>
```

---

## 8. Guardrails Reminder

- Certified modules (Core, Accounting, Reporting, Enterprise Nav) are **not modified** in a routine deployment.
- Any deployment touching a certified module requires re-certification per the module's certification doc — this runbook does not authorize such changes.
- Verified fixes only. No speculative changes shipped to Production.
- Every deployment is reversible or forward-fixable within one business day.
