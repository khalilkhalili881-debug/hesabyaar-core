# Audit Reporting — v1.9.8

## Formats

- **CSV** — first-class export from the Audit Center header.
  `id, timestamp, user, role, company, branch, module, action, status, severity, description, documentId, documentType`.
- **Excel** — open the CSV in Excel or import via Data → Get Data → CSV.
- **PDF** — use the browser's Print → Save as PDF on the Audit Center
  after applying the desired filters.

## Building a custom report

```ts
import { listEvents, filterEvents, toCSV } from "@/lib/audit";

const events = filterEvents(listEvents(), {
  from: Date.now() - 30 * 86_400_000,
  module: "accounting",
  severity: "warning",
});
console.log(toCSV(events));
```

## Standard reports

| Report | Filter |
| ------ | ------ |
| Login history | `module: "authentication"` |
| Security review | `severity: "critical"` |
| Journal changes | `module: "accounting"` + action prefix `journal-*` |
| Workflow activity | `module: "workflow"` |
| Failed events | `status: "failure"` |
