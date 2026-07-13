# Audit User Guide — v1.9.8

## Where

Administration → **Audit Center** (`/administration/audit`).

## What you see

- **Header stats**: Events, Critical, Warnings, Failures.
- **Chain status**: verified / broken.
- **Filters**: search, module, severity, status, date range.
- **Tabs**: Events, Timeline, Access log.

## Actions

- **Export CSV** — exports the filtered view. The export is itself
  recorded in the Access log.
- **Clear** (owner/admin only) — wipes the local log; the clear event
  is recorded first.

## Company / branch isolation

The list is scoped through `useActiveCompany()`. Global events
(`companyId === null`) are visible to every scope.
