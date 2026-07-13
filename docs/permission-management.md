# Permission Management (v1.9.9)

## Roles

| Role | Description | Locked |
|------|-------------|--------|
| Owner | Full unrestricted control | ✅ |
| System Administrator | Configurable platform administration | |
| Administrator | Operational administration of a company | |
| Manager | Approve & review; limited configuration | |
| Accountant | Ledger and posting duties | |
| Sales | Sales trade documents & CRM | |
| Purchase | Purchase trade documents | |
| Inventory | Warehouses, stock, transfers, counts | |
| Cashier | Treasury cash receipts & payments | |
| Auditor | Read-only cross-module review + exports | |

## Modules × Actions

Modules: `accounting, sales, purchase, inventory, treasury, reports, workflow,
audit, users, settings`.

Actions: `view, create, edit, delete, approve, export, configure`.

The full matrix is `PermissionMatrix = Record<RoleSlug, Record<Module, Action[]>>`.
Owner is locked to `ALL_ACTIONS` for every module.

## Visual matrix

`/administration/settings/roles` renders a role picker and a live
module × action grid with coverage percentages per role. Owner rows are
disabled.

## Persistence & Audit

Changes save to `hesabyaar.settings.v1.permissions` and capture an
`administration:settings-changed` audit event with severity `notice`.

## Programmatic access

```ts
import { loadPermissions, permissionCoverage } from "@/lib/settings";

const matrix = loadPermissions();
const adminCoverage = permissionCoverage(matrix, "admin"); // % 0-100
const canApproveJournals = matrix.accountant.accounting.includes("approve");
```
