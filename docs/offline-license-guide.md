# Offline License Guide — HesabYaar ERP v1.8.8

HesabYaar continues to operate during connectivity loss. The license engine
never blocks certified business flows unless the license has both expired
AND exhausted its grace period.

## Grace periods

* Cloud — 7 days
* Offline — 30 days
* Trial — 15 days
* Enterprise / Self-hosted — unlimited

Grace is measured in days since `expiresAt`. When the machine reconnects,
the next successful online validation resets `offlineSinceDays` and
transitions the license back to `active`.

## Offline validation

`validate({ online: false })` runs entirely locally: it re-computes the
signature, compares expiry to `Date.now()`, computes remaining grace, and
appends a `validated_offline` audit event.

## User experience

* Green — Active
* Amber — Grace (banner recommended in host apps)
* Red — Expired (owner must reactivate)
