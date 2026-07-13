# Local Storage Architecture — v1.8.1

The local persistence layer lives in `src/lib/offline/`.

## Backends
| Environment | Backend | Notes |
|---|---|---|
| Modern browser / PWA | IndexedDB (`hesabyaar_offline` db, `records` store) | Durable, MB–GB capacity |
| SSR / no-window | No-op | All methods return safe defaults |
| Preferences | `localStorage` (`hesabyaar.offline.settings`) | Small, synchronous |

## Object Store: `records`
- Key: `${companyId}::${entity}::${localId}`
- Indexes:
  - `by_company_entity` on `[companyId, entity]` for fast list-by-tenant queries.
  - `by_state` on `state` for pending/conflict scans.

## Record shape
```ts
interface OfflineRecord<T> {
  meta: {
    localId: string;        // client UUID
    serverId?: string|null; // set after sync
    companyId: string;      // multi-tenant scope
    branchId?: string|null; // sub-scope
    userId?: string|null;
    entity: string;
    state: SyncState;
    version: number;
    createdAt: string;
    updatedAt: string;
    syncedAt?: string|null;
    lastError?: string|null;
  };
  data: T;
}
```

## API surface (presentation-safe)
- `offlineStorage.available()`
- `offlineStorage.put(entity, record)`
- `offlineStorage.get(entity, companyId, localId)`
- `offlineStorage.list(entity, companyId)`
- `offlineStorage.delete(entity, companyId, localId)`
- `offlineStorage.clearCompany(companyId)`
- `offlineStorage.clearAll()`
- `offlineStorage.stats(companyId?)`
- `newLocalId()` — UUID v4 helper.

All methods are safe to call during SSR (they short-circuit).

## Cross-platform readiness
- **Web / PWA**: IndexedDB natively.
- **Android / iOS via Capacitor**: IndexedDB works out of the box on WKWebView
  and Android WebView. Native SQLite adapter can plug into the same
  `offlineStorage` interface without changes to callers.
- **Desktop (Electron / Tauri)**: same interface, IndexedDB or file-backed
  KV store.
