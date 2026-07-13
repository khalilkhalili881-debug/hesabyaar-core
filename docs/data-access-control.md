# Data Access Control

The Access panel in the Governance Center is a live feed of every governance action — access, export, archive, restore, policy change and quality issue.

## What is captured
For each event:
- Timestamp
- Actor (user identifier) and role
- Module, action and free-form detail
- Success / failure flag
- Severity (`info`, `notice`, `warning`, `critical`)
- Company and branch scope

## Where it lives
- Governance events: `localStorage` ring buffer (1,000 items) via `src/lib/governance/store.ts`.
- Certified Audit Trail: every governance event is mirrored to `@/lib/audit` under the `administration` module with a hash-chained record.

## Isolation
Events carry `companyId` and `branchId`. The Governance Center scopes views by the active company/branch using `useActiveCompany()`.

## Privacy
No PII is logged in event details beyond the actor identifier and free-form descriptions written by callers. Sensitive fields remain masked according to configured Privacy Rules.

## Export
Governance access logs can be exported through the standard Audit Center CSV export (`downloadCSV(...)`).
