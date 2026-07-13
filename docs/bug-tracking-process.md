# Bug Tracking Process (v1.5.0)

Applies to HesabYaar ERP from v1.5.0 onward. Certified modules remain untouched; fixes must be minimal, additive, backward compatible, and production safe.

---

## 1. Severity Classification

| Severity | Definition | Response |
| --- | --- | --- |
| **Critical** | Data loss, accounting imbalance, security/RLS leak, complete outage, or wrong financial figures shown to users. | Immediate — contain within 1 h, fix within 24 h. |
| **High** | Major workflow broken (cannot post an invoice, cannot generate a core report), performance regression > 2× target, auth failure for a role. | Fix within 3 business days. |
| **Medium** | Non-blocking workflow issue, degraded UX, incorrect but non-financial data, isolated slowness. | Fix within 2 weeks. |
| **Low** | Cosmetic, copy, minor UX polish, non-critical console warnings. | Batched in next stabilization window. |

## 2. Bug Record Template

Copy into the tracker (or `docs/user-feedback-log.md`) for every issue.

```
ID:            HY-YYYYMMDD-NNN
Title:
Severity:      Critical | High | Medium | Low
Reported by:
Reported on:
Module:        Accounting | Trade | Inventory | Treasury | Reports | Nav | Auth | Other

Description:
  What the user saw. Steps to reproduce. Expected vs actual.

Impact:
  Who is affected, how often, what breaks, financial or security implication.

Root cause:
  The underlying reason (data, code path, config, permission).

Fix:
  What was changed. Files or config. Confirm additive and no certified module touched.

Verification:
  Exact steps that fail before the fix and pass after. Include screenshots or query results.

Regression check:
  Which certified modules were re-tested (Accounting, Reports, etc.) and outcome.

Status:        Open | In Progress | Fixed | Verified | Closed
Released in:   vX.Y.Z
```

## 3. Triage Rules

1. Every incoming issue gets a severity within 1 business day.
2. Critical issues bypass the queue and page on-call immediately.
3. Any accounting imbalance, RLS denial pattern, or cross-company access attempt is Critical by default.
4. A fix that would touch a certified module is not permitted — instead, wrap it, guard it, or feature-flag around it, and open a re-certification request.

## 4. Verification Requirements

- **Reproduce first, fix second.** No fix is merged without a reproduction.
- **Diff review** must confirm no changes to: Core Platform files, Accounting Engine (`src/lib/accounting/*` posting/journal logic), Reporting calculations (`src/lib/reports/reports.functions.ts` numeric paths), or database migrations that alter certified tables.
- **Data-quality checks** from `docs/production-operations.md` §6 must pass after any Critical fix.
- **Regression pass** across Accounting → Sales → Purchase → Inventory → Treasury → Reports → Navigation for Critical/High.

## 5. Post-Mortem (Critical/High)

Within 5 business days of resolution, capture:

- Timeline (detected → contained → fixed → verified)
- Root cause
- Why it wasn't caught earlier
- Preventive action (test, monitor, doc)
- Owner and due date for preventive action
