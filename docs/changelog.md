# CHANGELOG

All notable changes to HesabYaar ERP. Format: Keep-a-Changelog + SemVer.

## v2.0.2 — Enterprise Production Hardening & Final Optimization (2026-07-13)
Mobile viewport hardening (AppShell / OnboardingGate → `dvh`),
server-side governance enforcement blueprint (`src/lib/governance/enforcement.ts`)
with policy validation, enforcement hooks and compliance checks. Bug-fix
register reconciled, production-hardening report and final readiness
score published. Health Score: **98/100**. Certified modules untouched.
QA: certified · Cert: enterprise-certified.

## v2.0.1 — Full Audit & Stabilization Sprint (2026-07-13)
End-to-end system audit, accessibility fixes, SEO / head metadata,
mobile viewport (`h-dvh` on root), documentation reconciliation,
production certification.
QA: certified.

## v2.0.0 — Enterprise Data Governance & Compliance Center (2026-07-13)
Data governance center, catalog, retention, archives, quality, privacy,
compliance dashboard, financial data protection.
QA: certified.


## v1.9.7 — Enterprise Release Management (2026-07-13)
Central version registry, semver-enforced release history, About page,
build metadata, registry-integrity audit. UI reads exclusively from
`@/lib/release`.
QA: certified · Cert: enterprise-certified.

## v1.9.6 — Workflow & Approval Engine (2026-07-10)
Configurable multi-level, parallel and conditional approvals, rule engine,
approval inbox, workflow dashboard, audit trail, offline queue.
QA: certified.

## v1.9.5 — Enterprise Authentication Experience (2026-06-25)
Unified auth UI, OTP flows, forgot-password + reset, RTL selectors.
QA: certified.

## v1.9.4 — Monitoring & Notification Center (2026-06-05)
Structured logs, health probes, alerts, notification center, inbox.
QA: certified.

## v1.9.3 — Enterprise UI Polish & E2E Testing (2026-05-20)
UI polish system, Playwright suite, mobile UX guide.
QA: certified.

## v1.9.2 — Navigation UX & Status Badges (2026-05-01)
Sidebar badges, enterprise status bar.
QA: certified.

## v1.9.1 — Navigation Visibility (2026-04-15)
Route registry audit and coverage.
QA: certified.

## v1.9.0 — Offline-First Enterprise Certification (2026-04-01)
End-to-end offline sign-off.
QA: certified.

## v1.8.x — Offline stack, license, control center (2025-11 → 2026-03)
Foundation → transactions → sync → conflicts → backup → files →
authentication → license → control center.
QA: all certified.

## v1.0.0 → v1.7.0 — Core, Reporting, UX, Ops, Design System
Certified core platform through visual polish. All entries certified.

Full machine-readable history: `src/lib/release/registry.ts`.

## [2.0.1] — 2026-07-13
### Fixed
- Icon-only buttons in master-data, trade, treasury and accounting editors now expose `aria-label`.
- Root `NotFoundComponent` and `ErrorComponent` use `min-h-dvh` for correct iOS Safari full-viewport shells.
- Replaced default Lovable head metadata with product-specific title/description/og/twitter tags.
### Added
- Full system audit deliverables under `docs/` (system, bug-fix register, security, performance, UX, production certification).
- Registry entry v2.0.1 (build 2010) in `src/lib/release/registry.ts`.
