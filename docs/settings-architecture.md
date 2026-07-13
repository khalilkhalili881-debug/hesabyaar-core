# Settings Architecture

## Layered Model

```
┌──────────────────────────────────────────────┐
│  Administration Center (hub, v1.7.2)         │
│  /administration                             │
│  /administration/$section                    │
├──────────────────────────────────────────────┤
│  Section registry                            │
│  src/lib/administration/sections.ts          │
├──────────────────────────────────────────────┤
│  Certified module screens (read/write)       │
│  /accounting/*, /master-data/*, /pricing/*,  │
│  /treasury/*, /reports/*, /inventory/*       │
├──────────────────────────────────────────────┤
│  Core Platform + Accounting Engine (frozen)  │
└──────────────────────────────────────────────┘
```

## Section Registry Shape

```ts
interface AdminItem {
  label: string;
  description?: string;
  to?: string;                  // link to certified route
  status?: "available" | "beta" | "coming-soon" | "read-only";
}
interface AdminGroup   { title: string; items: AdminItem[]; }
interface AdminSection { slug: string; emoji: string; title: string;
                         tagline: string; groups: AdminGroup[]; }
```

Adding a new capability = add an entry in `ADMIN_SECTIONS`. Nothing else
needs to change; the hub and section pages render it automatically.

## Status Semantics

| Status        | Meaning                                                    |
|---------------|------------------------------------------------------------|
| `available`   | Fully implemented and linked to a certified route.         |
| `beta`        | Implemented, opt-in, feedback welcome.                     |
| `read-only`   | Displayed for transparency; edited elsewhere or by system. |
| `coming-soon` | Planned. Visible so admins can anticipate roadmap.         |

## Compliance

The Administration Center is a *presentation-only* layer. It does not:

- write to the database directly,
- alter posting rules or accounting logic,
- rewrite navigation or reporting semantics,
- introduce new API contracts.
