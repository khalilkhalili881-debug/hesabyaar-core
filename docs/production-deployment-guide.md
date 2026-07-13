# Production Deployment Guide — HesabYaar ERP v1.9.0

## Pre-Flight

1. Confirm license plan and grace period per deployment profile.
2. Provision backend (Lovable Cloud) and verify environment variables.
3. Configure authentication providers (email, mobile OTP) and country codes.
4. Register initial Owner and System Administrator accounts.

## Deployment Steps

1. Publish the application through the platform publish flow.
2. Verify `/administration/control-center` loads and reports healthy snapshot.
3. Run a manual backup from `/administration/backup` and confirm verification.
4. Execute a sync cycle from `/administration/sync` with a test transaction.
5. Register at least one trusted device from `/administration/devices`.

## Post-Deployment

- Schedule periodic backups.
- Monitor operational notifications in Control Center.
- Review audit logs weekly.
- Rotate OTP provider credentials per organization policy.

## Rollback

- Restore from most recent verified backup snapshot.
- Emergency export available from Backup Center.

## Support Matrix

| Scenario | Supported |
|----------|-----------|
| Offline field operation | Yes |
| Multi-device | Yes |
| Multi-branch | Yes |
| Multi-company | Yes |
| Self-hosted grace | Yes (per plan) |
