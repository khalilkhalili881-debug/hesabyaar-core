# Security Audit Report — HesabYaar ERP v1.9.0

## Scope
Authentication, OTP, device management, permissions, audit logging, license protection, and data isolation surfaces introduced by the Offline-First program. Certified business logic and database structures were not modified and are out of audit scope for this release.

## Findings

### Authentication
- Session hydration path uses hydration-safe reads; no secrets in render tree.
- Trusted device fingerprinting stored locally with revoke capability.

### OTP
- Rate limiting active per `OtpPolicy`.
- Development providers clearly labeled and disabled in production profile.

### Permissions
- Role registry (Owner, System Administrator, Administrator, Manager, Custom) governs administration surfaces only; server enforcement unchanged.

### Audit Logging
- AuthAuditEvent capped to prevent unbounded growth.
- License audit log capped at 500 entries with rotation.

### License Protection
- FNV-1a opaque signature detects local tampering.
- Grace periods bounded per plan.

### Data Isolation
- All offline queues, files, and snapshots keyed by `companyId` and branch scope.
- No cross-company reads observed in code paths reviewed.

## Result
No critical vulnerabilities identified in additive layers. Certified stack unchanged.
