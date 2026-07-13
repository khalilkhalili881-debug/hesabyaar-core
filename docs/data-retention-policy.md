# Data Retention Policy

Retention policies are configured per module and scope (global / company / branch) in **Administration → Data Governance → Retention**.

## Policy fields
- **Module** — one of the governed data surfaces.
- **Retention** — numeric duration in the chosen unit.
- **Unit** — `days`, `months`, `years`, or `forever`.
- **Archive after** — days before a record is auto-archived (null when unit is `forever`).
- **Auto cleanup** — when enabled, expired records may be automatically purged. **Never allowed** on financially protected modules.
- **Legal hold** — prevents any cleanup or archive purge regardless of retention.
- **Financial protected** — automatically enforced for `transactions`, `documents`, and `audit` modules.

## Guarantees
- Auto cleanup is silently disabled by `saveRetentionPolicy(...)` for any financially protected module.
- Every save emits a `policy-change` governance event and an `administration/settings-changed` audit event.
- Legal holds are a hard block — they override retention entirely.

## Recommended defaults
| Module        | Retention | Notes                                   |
| ------------- | --------- | --------------------------------------- |
| Transactions  | Forever   | Financial protected — never auto purge  |
| Documents     | 10 years  | Financial protected                     |
| Audit         | Forever   | Immutable hash-chain                    |
| Customers     | 7 years   | Regulatory (tax, KYC)                   |
| Suppliers     | 7 years   |                                         |
| Products      | Forever   |                                         |
| Attachments   | 5 years   |                                         |
| Users         | Forever   | Deactivate rather than delete           |
