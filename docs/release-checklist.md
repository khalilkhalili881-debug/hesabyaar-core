# Release Checklist (v2.0.9)

Live in `/administration/release-ops`. This file mirrors the
checklist definitions so they can be reviewed offline.

## Pre-deploy

| Item                                          | Severity | Owner            |
| --------------------------------------------- | -------- | ---------------- |
| Verify release registry integrity             | Critical | Release Manager  |
| Module certification matrix green             | Critical | QA Lead          |
| Pre-deploy database backup taken              | Critical | Ops              |
| Feature flag defaults reviewed (all ON)       | Warning  | Release Manager  |
| Security scan clean, sanitizers in place      | Critical | Security         |
| Migrations reviewed & reversible/additive     | Critical | DBA              |
| Stakeholder communication sent                | Info     | Release Manager  |

## Post-deploy validation

| Item                                          | Severity | Owner        |
| --------------------------------------------- | -------- | ------------ |
| Sign-in → Dashboard smoke passes              | Critical | QA Lead      |
| Runtime route sweep clean (24 routes)         | Critical | QA Lead      |
| Flagship reports render & export              | Critical | Finance QA   |
| Governance server enforcement responsive      | Warning  | Ops          |
| Performance within budget                     | Warning  | Performance  |
| No new client error spikes (first 30 min)     | Critical | SRE          |

## Rollback

| Item                                          | Severity | Owner            |
| --------------------------------------------- | -------- | ---------------- |
| Freeze writes for affected modules            | Critical | Release Manager  |
| Disable non-certified enhancements (flags)    | Critical | Release Manager  |
| Confirm database snapshot availability        | Critical | DBA              |
| Redeploy last certified build                 | Critical | Ops              |
| Re-run post-deploy checklist on rollback      | Critical | QA Lead          |
| Open incident record & schedule post-mortem   | Warning  | Release Manager  |

## Sign-off

The release is considered successful when:

- Every **Critical** post-deploy item is **Passed**.
- No `Warning` post-deploy item has been marked **Failed** without a
  note explaining the accepted risk.
- No feature flag is left OFF unless a follow-up ticket is filed.
