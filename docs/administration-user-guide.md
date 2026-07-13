# Administration User Guide

## Getting there

Sidebar → **Administration** → **Administration Center** (v1.7.2).

The Administration Home shows:

- System health, database, license and role snapshot.
- Companies, branches and active-session counts.
- Recent administrative activity and system alerts.
- A grid of every administration module.

## Working with sections

Click any module tile to open `/administration/<section>`. Each section
lists grouped settings with a status badge:

- **Available** — click to jump straight to the certified screen.
- **Read only** — informational; managed elsewhere (system or engine).
- **Beta** — usable but under evaluation.
- **Coming soon** — planned; helps you anticipate the roadmap.

Use the "Jump to another module" strip at the bottom to move between
administration surfaces without going back to the home page.

## Guardrails

- No destructive controls are exposed from the hub itself.
- All actual writes happen inside the certified module screens with
  their existing role checks and RLS.
- Coming Soon items do not perform any action; they are placeholders
  that describe the intended UX.

## Recommended personas

- **Owner / System Administrator** — full access to every section.
- **Finance Director / Manager** — Finance & Accounting, Reports.
- **Sales / Purchase / Warehouse Managers** — their respective sections.
- **Auditor** — Audit Center + read-only across sections.
