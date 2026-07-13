# Enterprise Release History

Full history is in `src/lib/release/registry.ts` (`RELEASE_HISTORY`) and
rendered live at `/administration/about`.

| Version | Release |
| ------- | ------- |
| 1.0.0 | Certified Core Platform |
| 1.0.1 | Financial Reporting Engine |
| 1.1.0 | Navigation & UX Certification |
| 1.2.0 | Production Readiness |
| 1.3.0 | Business Pilot |
| 1.4.0 | Go Live Certification |
| 1.5.0 | Production Operations |
| 1.5.1 | Production Usage Review |
| 1.6.0 | Enterprise Design System |
| 1.6.1 | UI Redesign |
| 1.7.0 | Visual Polish |
| 1.8.0 | Enterprise Foundation |
| 1.8.1 | Offline Foundation |
| 1.8.2 | Offline Transaction Engine |
| 1.8.3 | Enterprise Sync |
| 1.8.4 | Conflict Resolution |
| 1.8.5 | Backup & Disaster Recovery |
| 1.8.6 | Offline File Storage |
| 1.8.7 | Authentication Foundation |
| 1.8.8 | License Management |
| 1.8.9 | Enterprise Control Center |
| 1.9.0 | Offline-First Enterprise Certification |
| 1.9.1 | Navigation Visibility |
| 1.9.2 | Navigation UX & Status Badges |
| 1.9.3 | Enterprise UI Polish & E2E Testing |
| 1.9.4 | Monitoring & Notification Center |
| 1.9.5 | Enterprise Authentication Experience |
| 1.9.6 | Workflow & Approval Engine |
| 1.9.7 | Enterprise Release Management |

Previously, features shipped in v1.9.3–v1.9.5 shared version numbers with
adjacent releases. This registry corrects the numbering and reserves
**v1.9.6** exclusively for the Workflow & Approval Engine and **v1.9.7**
for Release Management.

## v2.0.1 — Full Audit & Stabilization Sprint (2026-07-13)

- Build: 2010 · HY-2026-017
- Type: patch · Channel: production · QA: certified · Certification: enterprise-certified
- Highlights: end-to-end system audit, accessibility fixes (aria-labels, tap targets), SEO & head metadata, mobile viewport (`min-h-dvh`), documentation reconciliation, production certification.
- Deliverables: `docs/final-system-audit.md`, `docs/bug-fix-register.md`, `docs/security-final-audit.md`, `docs/performance-final-audit.md`, `docs/ux-final-audit.md`, `docs/production-certification.md`.

## v2.0.2 — Enterprise Production Hardening & Final Optimization (2026-07-13)

- Build: 2020 · HY-2026-018
- Type: patch · Channel: production · QA: certified · Certification: enterprise-certified
- Highlights: mobile viewport hardening (AppShell / OnboardingGate → `dvh`), server-side governance enforcement blueprint (`src/lib/governance/enforcement.ts`), security & performance review, bug-fix register reconciled, Health Score 98/100.
- Deliverables: `docs/production-hardening-report.md`, `docs/final-readiness-score.md`, updated `docs/bug-fix-register.md`, `docs/changelog.md`, `docs/release-history.md`.
- Certified modules: untouched.
