# Activity Timeline — v1.9.8

Rendered in the Audit Center **Timeline** tab. Uses the same filtered
event set as the Events table, capped to 60 items for readability.

## Timeline scopes

The same primitives support four scopes without extra code — pass the
matching filter:

```ts
import { filterEvents, useAuditEvents } from "@/lib/audit";
const events = useAuditEvents();

// User timeline
filterEvents(events, { user: "owner@hesabyaar" });
// Company timeline
filterEvents(events, { companyId: myCompanyId });
// Module timeline
filterEvents(events, { module: "accounting" });
// Document timeline
filterEvents(events, { query: "JE-2026-0044" });
```

## Design

Newest at the top, colored dot per severity, event line, metadata below.
Timeline is a pure derivation of the filtered events — no separate store.
