# Compliance Center

The Compliance dashboard aggregates the health of the governance program into one score and five signals.

## Health Score
Composite 0–100 metric computed by `computeSnapshot()` in `src/lib/governance/store.ts`:
- Starts at 100.
- Subtracts up to 40 points for critical governance events in the last 30 days.
- Subtracts up to 30 points weighted by data quality findings.
- Subtracts 15 points when no retention policies exist.

## Signals
- **Policies configured** and **legal holds** — visibility into the retention program.
- **Exports (30d)** and **Access events (30d)** — usage governance.
- **Quality issues** — outstanding data quality findings.
- **Archives** — archive volume.

## Notifications
Critical governance events and large exports (>5,000 rows) surface immediately in the Notification Center for owners, sysadmins, admins and auditors.

## Reporting
Governance events feed the certified Audit Trail. Any Audit Report scoped to the `administration` module includes governance activity.
