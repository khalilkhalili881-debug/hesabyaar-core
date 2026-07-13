# Operations Dashboard Guide — HesabYaar ERP v1.8.9

The Enterprise Control Center is the single operational surface for
administrators.

## Daily flow

1. Open **Administration → Enterprise Control Center**.
2. Scan the eight status cards for any amber/red indicator.
3. Clear the **Operational Alerts** list — each alert deep-links to its
   specialist page (Sync, Backup, License, Files, Devices).
4. Use **Search & Filter** to investigate a specific transaction, device,
   backup or log entry across all local stores in one query.

## Escalations

| Signal                              | Action                             |
|-------------------------------------|------------------------------------|
| Sync failed > 0                     | Open Sync Center, retry failed.    |
| Conflicts > 0                       | Open Conflict Center.              |
| Backup corrupt or count = 0         | Open Backup & Recovery.            |
| License grace / expired             | Open License Management.           |
| Storage growing large               | Clear temporary files.             |
| Security event (new device)        | Open Trusted Devices.              |

## Performance

The collect step is fully client-side and scoped to the active company. It
scales linearly with the number of local records; large audit logs are
capped at 200 for sync log and 100 for search hits to keep the dashboard
responsive on modest devices.
