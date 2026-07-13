
# HesabYaar ERP — Full Audit & Stabilization Sprint (v2.0.1)

Additive-only. Certified accounting, financial, posting, and business workflows are frozen unless a verified critical bug is found (and only after explicit approval).

## Phase 1 — Discovery (read-only, no code changes)

1. **Static sweep**
   - Run `tsgo` typecheck across the repo.
   - Run ESLint on `src/**`.
   - Run `bunx vitest run` (unit) and `playwright` suites listed in `tests/e2e/`.
   - `code--dependency_scan` for vuln audit.
   - `supabase--linter` for DB/RLS findings.
2. **Runtime sweep**
   - Inspect current console/network snapshots + dev-server SQLite logs for the known `__root__` error already visible in console.
   - Boot preview via Playwright, walk critical routes (`/`, `/auth`, `/dashboard`, `/inventory`, `/sales/*`, `/purchase/*`, `/accounting/*`, `/reports/*`, `/administration/*`, `/approvals`, `/inbox`), capture screenshots + console.
3. **Structural sweep**
   - Diff `src/routes/**` vs `src/routeTree.gen.ts` for orphan/dead routes.
   - Cross-check `src/lib/navigation/modules.tsx`, `EnterpriseSidebar`, `CommandPalette`, `QuickActionsMenu`, `AutoBreadcrumbs` for broken `to=` targets.
   - Cross-check `src/lib/administration/sections.ts` against actual admin routes.
   - Verify `src/lib/release/registry.ts` vs `docs/release-history.md` / `docs/version-registry.md`.
   - Verify docs (`docs/*`) references match real modules/routes.

## Phase 2 — Audit Report (deliverable, before any fix)

Produce `docs/final-system-audit.md` with every finding classified Critical / High / Medium / Low / Informational, grouped by the 12 audit domains from the brief (Code Quality, Navigation, Auth & Security, Users & Permissions, Accounting Safety, Business Flow, Offline, Backup, Performance, UI/UX, Data Governance, Documentation). Each finding: Issue ID, Title, Category, Severity, Root Cause, Proposed Fix, Risk, Approval-required flag.

Companion docs seeded in the same pass:
- `docs/bug-fix-register.md` — living register mirroring the report entries + status.
- `docs/security-final-audit.md` — auth, RLS, session, permissions, secrets exposure.
- `docs/performance-final-audit.md` — startup, list virtualization, report speed, memory.
- `docs/ux-final-audit.md` — desktop/tablet/mobile, forms, tables, empty/error/loading, a11y (leveraging `skill/accessibility`).
- `docs/production-certification.md` — final health score + go/no-go.

## Phase 3 — Safe Fixes (additive only)

Apply fixes flagged **SAFE** in the report. Bucket:

- **Navigation**: broken links, missing `<Outlet />`, dead `to=` targets, sidebar/command-palette mismatches, mobile nav gaps.
- **Code quality**: TS/ESLint errors, unused exports (only when import graph confirms), duplicate imports, missing route error/notFound boundaries per `tanstack-errors-notfound`.
- **UI/UX & a11y**: icon-only buttons missing `aria-label`, `text-gray-*` → semantic tokens, single `<main>`, tap targets, `h-dvh`, empty/loading/error states on list pages.
- **Docs**: reconcile version registry, release history, module names, screenshots-of-truth.
- **Performance**: lazy imports for heavy admin routes, memoized selectors, list windowing where trivially safe.
- **Governance/Notifications/Audit/Workflow**: minor bugs in the newly-added subsystems only.

Every touched file re-verified via typecheck + targeted vitest + Playwright screenshot.

## Phase 4 — Regulated Areas (report only, NO code change)

Findings in Accounting engine, financial formulas, posting logic, DB schema, RLS, or certified business workflows are documented with a proposed fix and **"Awaiting user approval"** status. No edits without a follow-up explicit approval message.

## Phase 5 — Release

- Append **v2.0.1 — Full Audit & Stabilization** to `src/lib/release/registry.ts` and `docs/release-history.md` / `docs/changelog.md`.
- Capture summary in `docs/production-certification.md` with:
  - Fixed issue count by severity
  - Remaining risks (with approval-required items)
  - Test matrix results
  - Final health score (0–100) derived from severity-weighted open findings
  - Production readiness verdict

## Guardrails

- No changes to: `src/integrations/supabase/*` auto-gen, `.env`, `supabase/config.toml`, accounting/*.functions.ts, trade posting, treasury posting, RLS/SQL.
- No new migrations.
- All new logic client-side + additive.
- Each fix batch validated before moving to the next; if a fix regresses a certified flow, revert and reclassify the finding as approval-required.

## Deliverables checklist

- [ ] `docs/final-system-audit.md`
- [ ] `docs/bug-fix-register.md`
- [ ] `docs/security-final-audit.md`
- [ ] `docs/performance-final-audit.md`
- [ ] `docs/ux-final-audit.md`
- [ ] `docs/production-certification.md`
- [ ] Safe fixes committed
- [ ] Approval-required list surfaced back to user
- [ ] v2.0.1 registered
