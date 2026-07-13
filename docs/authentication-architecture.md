# Authentication Architecture (v1.8.7)

Additive foundation. Certified server-side auth is not modified.

## Modules
- `src/lib/auth/phone.ts` — E.164 normalization with per-country configs
  (Afghanistan, Pakistan, India, UAE — extensible).
- `src/lib/auth/otp.ts` — OTP engine, pluggable provider registry, rate limits.
- `src/lib/auth/devices.ts` — Trusted device registry + local audit log.
- `src/lib/auth/settings.ts` — Owner/admin controlled auth policy.

## Surfaces
- `/administration/authentication` — OTP policy, methods, providers, sandbox.
- `/administration/devices` — Trusted devices + login history.

## Principles
- Pluggable providers (SMS / WhatsApp / email) via `registerOtpProvider`.
- International-first phone handling.
- Local audit trail with capped history (500 events).
- Ready for future synchronization through the Sync Engine.
