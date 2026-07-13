# Enterprise Licensing — HesabYaar ERP v1.8.8

Enterprise and Self-hosted plans unlock:

* Unlimited offline grace period
* Higher default `maxBranches` (50)
* Multi-branch, multi-company and API-access module entitlements
  (toggleable per contract)
* Installation registry for asset tracking

## Module control

Each license carries an entitlement list. Toggling a module through the
License Management dashboard emits a signed update and a `module_toggled`
audit event. Toggles are metadata only — certified modules remain fully
present in the runtime.

## Deployment models

| Model         | License plan      | Notes                                |
|---------------|-------------------|--------------------------------------|
| Cloud         | cloud / trial     | Online-first, short grace            |
| Offline field | offline           | 30-day grace, sync via v1.8.3 engine |
| Enterprise    | enterprise        | Unlimited grace, larger caps         |
| On-premises   | self-hosted       | Unlimited grace, air-gapped OK       |
