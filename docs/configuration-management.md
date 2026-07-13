# Configuration Management (v1.9.9)

## Data model

All settings live in `src/lib/settings/registry.ts`. Each category has a
typed shape, a `DEFAULT_*` constant, and `load*` / `save*` helpers.

| Category | Type | Storage Key |
|----------|------|-------------|
| General | `GeneralSettings` | `hesabyaar.settings.v1.general` |
| Appearance | `AppearanceSettings` | `hesabyaar.settings.v1.appearance` |
| Security | `SecuritySettings` | `hesabyaar.settings.v1.security` |
| Audit | `AuditSettings` | `hesabyaar.settings.v1.audit` |
| Roles | `PermissionMatrix` | `hesabyaar.settings.v1.permissions` |

## Read / write contract

```ts
import { loadGeneral, saveGeneral, DEFAULT_GENERAL } from "@/lib/settings";

const state = loadGeneral();          // hydrated with defaults
saveGeneral({ ...state, timeZone: "Asia/Kabul" });
```

Every write invokes the audit engine:

```ts
capture({
  module: "administration",
  action: "settings-changed",
  description: "Updated Security settings",
  severity: "notice",
});
```

## Additive guarantee

The layer never modifies:

- Accounting engine
- Reporting engine
- Journal / posting rules
- Business logic or API contracts

The registry is presentation + local persistence. Enterprises can bind these
values into their own runtime by reading the same keys.
