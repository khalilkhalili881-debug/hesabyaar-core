# Workflow Engine — HesabYaar ERP v1.9.5

Additive, presentation-layer workflow orchestration for the enterprise. The
engine sits on top of the certified accounting stack and never mutates
posting rules, journals, or ledger balances.

## Status model

Every request travels through the states:

`draft → pending → under-review → approved | rejected | cancelled → completed`

## Layers

| Module | File | Responsibility |
| --- | --- | --- |
| Types | `src/lib/workflow/types.ts` | Contracts (statuses, actions, definitions, requests, permissions). |
| Definitions | `src/lib/workflow/definitions.ts` | Configurable workflow definitions + rule engine. |
| Store | `src/lib/workflow/store.ts` | Request persistence, offline queue, hooks. |
| Engine | `src/lib/workflow/engine.ts` | `submitRequest` / `performAction` orchestration. |
| Seed | `src/lib/workflow/seed.ts` | First-run demo requests for the inbox. |
| Public API | `src/lib/workflow/index.ts` | Barrel export, permissions helper. |

## Extensibility

Any future ERP module can plug in with two calls:

```ts
import { submitRequest, performAction } from "@/lib/workflow";
```

No schema change, no certified module change.
