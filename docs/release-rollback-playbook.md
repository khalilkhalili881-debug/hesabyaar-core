# Release Rollback Playbook (v2.0.9)

**Applies to:** HesabYaar ERP v2.0.5 → v2.0.8 and future releases.
**Owner:** Release Manager.
**Console:** `/administration/release-ops`.

This playbook is the single source of truth for safely reverting a
production deploy when post-deploy validation fails. Every step is
tracked in the Release Operations console so state survives page
reloads and is auditable after the fact.

## Guiding principles

1. **Additive-only migrations.** No release is allowed to ship a
   destructive migration. Rollback therefore never requires a
   database restore in the normal path — the previous build simply
   ignores the additive columns/tables.
2. **Feature flags before redeploy.** Every non-certified enhancement
   introduced since v2.0.3 ships with a runtime kill-switch. A single
   "Kill all feature flags" click restores certified baseline behavior
   in seconds — no code redeploy required.
3. **Certified business logic is never gated.** Accounting posting,
   RLS policies, sync engine and audit chain are considered certified
   and are not registered as feature flags.
4. **Rollback is a checklist, not a heroic act.** No unwritten steps.

## Rollback triggers

Trigger the rollback flow if **any** of the following is true within
the first 30 minutes of deploy:

- Sign-in → Dashboard smoke fails on production.
- Any critical post-deploy checklist item is marked "Fail".
- Runtime error rate exceeds 2× the prior 24 h baseline.
- Governance / audit writes fail or `governance_events` shows guard
  violations.
- Financial report totals disagree with the prior release for the
  same fiscal period on a re-run.

## Standard rollback sequence

1. Open `/administration/release-ops`.
2. Click **Trigger rollback** — this pins the rollback banner and
   surfaces the suggested fallback release.
3. Under **Feature flags**, click **Kill all feature flags**. This
   disables the executive analytics panels, branded report shell,
   DOCX export, server-side governance UI, dashboard personalization
   and (as a last resort) the hydration safety framework.
4. Post an announcement freezing writes for the affected modules.
5. Confirm the most recent pre-deploy backup snapshot is available.
6. Redeploy the previous enterprise-certified release from the
   registry (see `src/lib/release/registry.ts`). No migration reversal
   is required for additive-only changes.
7. Run the full **Post-deploy** checklist against the rolled-back
   build. Every critical item must pass before lifting the freeze.
8. Open an incident record in `docs/bug-fix-register.md` and schedule
   the post-mortem.

## Partial rollback (preferred when possible)

Most issues can be contained without a full redeploy:

| Symptom                              | Flag to disable                       |
| ------------------------------------ | ------------------------------------- |
| Report rendering crash               | `reporting.branded-shell`             |
| DOCX export failure                  | `reporting.export-docx`               |
| Dashboard chart crash                | `analytics.executive-panels`          |
| Retention RPC errors                 | `governance.server-enforcement`       |
| Dashboard layout corruption          | `ui.dashboard-personalization`        |
| Confirmed hydration regression       | `ui.hydration-guard` (last resort)    |

If disabling the responsible flag restores service, mark the failed
post-deploy items as passed with a note referencing the flag, and
leave the flag off until a fix ships.

## Never do this

- Restore the database from a snapshot without written approval from
  the DBA and Release Manager.
- Manually edit `src/routeTree.gen.ts`, `client.ts`, or any
  `docs/*-certification*.md` retroactively.
- Roll forward with new code changes while a rollback is in progress —
  finish the rollback first, then start a new release cycle.
