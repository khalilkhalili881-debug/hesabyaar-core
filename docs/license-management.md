# License Management — Owner / Administrator Guide

Open **Administration → License Management** to manage the deployment
license.

## Actions

* **Activate** — Fill company, owner, plan, and caps, then activate. A
  primary installation is registered automatically.
* **Deactivate** — Marks the license inactive; certified functionality
  remains available for continuity, but the license status displays as
  `INACTIVE` for auditors.
* **Change plan** — Switches plan and re-applies the default grace policy.
* **Toggle modules** — Enables or disables entitlements. Metadata only.
* **Register / revoke installations** — Track devices bound to the license.
* **Validate now** — Runs online + offline validation and appends an audit
  event.

## Audit trail

Every activation, validation, plan change, module toggle, installation
change and integrity failure is stored in the local audit log
(`hy.license.audit.v1`, capped at 500 entries).

## Security

* Signature integrity guards against tampering with the stored record.
* Duplicate activations are safe — the previous record is overwritten and
  the previous state remains in the audit log.
* Grace-period logic cannot be manipulated through the UI; extending grace
  requires re-activation with a new plan.
