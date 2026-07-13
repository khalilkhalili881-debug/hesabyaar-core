# Offline Settings Guide — v1.8.1

Navigate to **Administration → Offline Settings** (or `/administration/offline`).

## Sections

### Connectivity
Live indicator (Online / Offline) driven by the browser network events.
Shows the last time connectivity changed.

### Local Storage
Displays whether IndexedDB is available on this device and the number of
cached records for the active company.

### Offline Mode
- **Enable Offline Mode** — turn local caching on or off.
- **Automatic Synchronization** — attempt sync when the connection returns
  (engine ships in v1.8.2).
- **Encrypt Local Data (preview)** — opts this device into local encryption
  once the encryption engine is enabled.
- **Offline Data Retention (days)** — how long synced records are kept before
  pruning. Default 30 days, min 1, max 365.

### Cache Management
- **Refresh** — recompute cache statistics.
- **Clear this company** — remove only the active company's local data.
- **Clear all local data** — wipe the local database on this device.

Clearing local data never affects server-side records, journal entries or
audit trails.

### Prepared Local Entities
A read-only list of the entities wired for local caching. The synchronization
engine (v1.8.2) will start populating them automatically.

## Recommended defaults
- Enable Offline Mode: **On**
- Automatic Synchronization: **On**
- Retention: **30 days**
- Encrypt Local Data: **Off** (until v1.8.2)
