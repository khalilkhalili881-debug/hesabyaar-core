# Device Management (v1.8.7)

## Registration
`registerCurrentDevice()` fingerprints the current browser and persists the
record in localStorage under `hesabyaar.auth.devices.v1`.

## Fields
`id`, `name`, `type` (browser / mobile-web / tablet / desktop), `userAgent`,
`platform`, `createdAt`, `lastActiveAt`, `trusted`, `revoked`.

## Operations
- `trustDevice(id, trusted?)`
- `renameDevice(id, name)`
- `revokeDevice(id)` / `removeDevice(id)`
- `listDevices()`

## Audit
`recordAudit({ kind, detail?, deviceId? })` logs events (capped at 500).
Kinds: `login_success`, `login_failure`, `otp_request`,
`otp_verify_success`, `otp_verify_failure`, `device_added`, `device_revoked`,
`session_expired`, `suspicious`.

## Surface
`/administration/devices` renders devices and the last 100 audit events.
