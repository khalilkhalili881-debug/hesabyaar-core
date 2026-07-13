# Data Quality Guide

The Quality panel surfaces findings for each governed module: missing information, duplicate records, invalid values and incomplete profiles.

## Finding fields
- `module` — the affected data surface.
- `kind` — `missing` | `duplicate` | `invalid` | `incomplete`.
- `field` — the specific attribute at fault.
- `count` — number of records affected.
- `severity` — `info`, `notice`, `warning` or `critical`.
- `detectedAt` — timestamp of detection.

## Detection
The Governance Center does not compute findings itself — that stays inside the certified modules where the data lives. Modules push findings via `setQuality(findings)` from `@/lib/governance`. The dashboard renders whatever findings are current.

## Workflow
1. Module detects an issue during its normal workflow (import validation, save-time checks, scheduled quality scan).
2. Module calls `setQuality([...])` with the current snapshot.
3. Compliance Officer reviews the Quality tab.
4. Resolution happens inside the source module — governance is read-only for data content.

## Escalation
Critical findings are eligible for automatic notification. Callers can pair a `setQuality` call with `recordGovernanceEvent({ action: "quality-issue", severity: "critical", ... })`.
