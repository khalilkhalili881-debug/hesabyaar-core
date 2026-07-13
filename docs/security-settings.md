# Security Settings (v1.9.9)

`/administration/settings/security` configures the additive security layer.
Certified server-side authentication is not altered.

## Password Policy

- `passwordMinLength` (6–64, default 10)
- `passwordRequireUppercase`
- `passwordRequireNumber`
- `passwordRequireSymbol`
- `passwordExpiryDays` (0 disables expiry)

## Session

- `sessionIdleMinutes` — inactivity logout window
- `sessionAbsoluteHours` — hard cap regardless of activity

## Lockout

- `lockAfterFailedLogins` — consecutive failures before lock
- `lockDurationMinutes` — automatic unlock window

## MFA & Trusted Devices

- `requireOtpForAdmins`
- `requireTrustedDevices`

## Audit

- `auditSecurityChanges` — when true, every security change captures a
  `notice`-severity audit event (in addition to the default `settings-changed`
  event emitted by the save helper).

## Owner-only escalation

Only Owner and System Administrator roles see the Security category by
default (permission matrix `settings.configure`). All other roles can `view`
but not `configure` from the visual role matrix.
