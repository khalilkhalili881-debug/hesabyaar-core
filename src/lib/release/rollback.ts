/**
 * Enterprise Release & Rollback Workflow (v2.0.9)
 *
 * Structured pre-deploy, post-deploy and rollback checklists used by the
 * Release Operations Console. Persists per-run state in localStorage so
 * operators can resume a deploy across page reloads. Purely presentational —
 * no certified business data is mutated by this module.
 */
import { useSyncExternalStore } from "react";
import { CURRENT_RELEASE, RELEASE_HISTORY, type ReleaseEntry } from "./registry";

export type ChecklistPhase = "pre-deploy" | "post-deploy" | "rollback";
export type ChecklistSeverity = "info" | "warning" | "critical";

export interface ChecklistItem {
  id: string;
  phase: ChecklistPhase;
  title: string;
  detail: string;
  severity: ChecklistSeverity;
  /** Owner role — informational label only. */
  owner: string;
}

export const CHECKLIST: ChecklistItem[] = [
  // ---------- Pre-deploy ----------
  {
    id: "pre.registry",
    phase: "pre-deploy",
    title: "Verify release registry integrity",
    detail:
      "Confirm auditRegistry() reports zero errors and CURRENT_RELEASE matches the intended target version.",
    severity: "critical",
    owner: "Release Manager",
  },
  {
    id: "pre.certification",
    phase: "pre-deploy",
    title: "Confirm module certification matrix is green",
    detail:
      "docs/module-certification-report.md shows PASS for every business module of the target release.",
    severity: "critical",
    owner: "QA Lead",
  },
  {
    id: "pre.backup",
    phase: "pre-deploy",
    title: "Take pre-deploy backup snapshot",
    detail:
      "Trigger a manual database backup and verify last backup timestamp in Backup & Recovery.",
    severity: "critical",
    owner: "Ops",
  },
  {
    id: "pre.flags",
    phase: "pre-deploy",
    title: "Review feature flag defaults",
    detail:
      "Every non-certified enhancement must ship with a working kill-switch. Confirm defaults ON.",
    severity: "warning",
    owner: "Release Manager",
  },
  {
    id: "pre.security",
    phase: "pre-deploy",
    title: "Security scan clean",
    detail:
      "No critical findings in the latest security scan; sanitizeSearchTerm applied to every .or()/.ilike().",
    severity: "critical",
    owner: "Security",
  },
  {
    id: "pre.migrations",
    phase: "pre-deploy",
    title: "Migrations reviewed & reversible",
    detail:
      "Every new migration is additive (no destructive column drops). Reversal script or fallback documented.",
    severity: "critical",
    owner: "DBA",
  },
  {
    id: "pre.comms",
    phase: "pre-deploy",
    title: "Stakeholder communication sent",
    detail:
      "Release notes and rollback contact posted to the operations channel.",
    severity: "info",
    owner: "Release Manager",
  },

  // ---------- Post-deploy validation ----------
  {
    id: "post.auth",
    phase: "post-deploy",
    title: "Sign-in → Dashboard smoke passes",
    detail:
      "Manual sign-in reaches /dashboard with no console errors. Regression suite for auth green.",
    severity: "critical",
    owner: "QA Lead",
  },
  {
    id: "post.routes",
    phase: "post-deploy",
    title: "Runtime route sweep clean",
    detail:
      "All 24 flagship routes return HTTP 200 (docs/runtime-regression-report.md).",
    severity: "critical",
    owner: "QA Lead",
  },
  {
    id: "post.reporting",
    phase: "post-deploy",
    title: "Flagship reports render & export",
    detail:
      "P&L, Balance Sheet, Trial Balance render via BrandedReportShell. PDF/XLSX/CSV/DOCX exports succeed.",
    severity: "critical",
    owner: "Finance QA",
  },
  {
    id: "post.governance",
    phase: "post-deploy",
    title: "Governance server enforcement responsive",
    detail:
      "governance_retention_policies RPCs respond; archive/restore paths audited.",
    severity: "warning",
    owner: "Ops",
  },
  {
    id: "post.performance",
    phase: "post-deploy",
    title: "Performance within budget",
    detail:
      "TTI < 3s on dashboard, list views render < 300 ms with normal payloads.",
    severity: "warning",
    owner: "Performance",
  },
  {
    id: "post.errors",
    phase: "post-deploy",
    title: "No new client error spikes",
    detail:
      "Monitoring shows no elevated error rate or hydration warnings within the first 30 minutes.",
    severity: "critical",
    owner: "SRE",
  },

  // ---------- Rollback ----------
  {
    id: "rb.freeze",
    phase: "rollback",
    title: "Freeze write operations for affected modules",
    detail:
      "Announce a short freeze via Announcements; block risky flows via feature flag kill-switches.",
    severity: "critical",
    owner: "Release Manager",
  },
  {
    id: "rb.flags-off",
    phase: "rollback",
    title: "Disable non-certified enhancements",
    detail:
      "Use 'Kill all feature flags' to revert to certified baseline UI/reporting behavior instantly.",
    severity: "critical",
    owner: "Release Manager",
  },
  {
    id: "rb.snapshot",
    phase: "rollback",
    title: "Confirm database snapshot availability",
    detail:
      "Verify most recent pre-deploy backup exists and is restorable. Do NOT restore without approval.",
    severity: "critical",
    owner: "DBA",
  },
  {
    id: "rb.revert",
    phase: "rollback",
    title: "Redeploy last certified build",
    detail:
      "Redeploy the previous release entry from the registry. Migrations that are additive-only need no reversal.",
    severity: "critical",
    owner: "Ops",
  },
  {
    id: "rb.verify",
    phase: "rollback",
    title: "Re-run post-deploy validation on the rolled-back build",
    detail:
      "Full post-deploy checklist must pass on the previous release before lifting the freeze.",
    severity: "critical",
    owner: "QA Lead",
  },
  {
    id: "rb.postmortem",
    phase: "rollback",
    title: "Open incident record & schedule post-mortem",
    detail:
      "Capture timeline, root cause and required fixes in docs/bug-fix-register.md before re-attempting the release.",
    severity: "warning",
    owner: "Release Manager",
  },
];

// ---------- Runtime state ----------

export type ItemStatus = "pending" | "passed" | "failed" | "skipped";

export interface ReleaseRunState {
  releaseVersion: string;
  startedAt: string;
  updatedAt: string;
  statuses: Record<string, ItemStatus>;
  notes: Record<string, string>;
  rollbackTriggered: boolean;
}

const STORAGE_KEY = "hy.release.run.v1";

function fresh(version: string): ReleaseRunState {
  const now = new Date().toISOString();
  const statuses: Record<string, ItemStatus> = {};
  for (const it of CHECKLIST) statuses[it.id] = "pending";
  return {
    releaseVersion: version,
    startedAt: now,
    updatedAt: now,
    statuses,
    notes: {},
    rollbackTriggered: false,
  };
}

function read(): ReleaseRunState {
  if (typeof window === "undefined") return fresh(CURRENT_RELEASE.version);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fresh(CURRENT_RELEASE.version);
    const parsed = JSON.parse(raw) as ReleaseRunState;
    // Repair missing keys as checklist evolves.
    const statuses = { ...parsed.statuses };
    for (const it of CHECKLIST) if (!(it.id in statuses)) statuses[it.id] = "pending";
    return { ...parsed, statuses };
  } catch {
    return fresh(CURRENT_RELEASE.version);
  }
}

let cache: ReleaseRunState = read();
const listeners = new Set<() => void>();

function persist(next: ReleaseRunState) {
  cache = { ...next, updatedAt: new Date().toISOString() };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
    } catch {
      /* ignore */
    }
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useReleaseRun(): ReleaseRunState {
  return useSyncExternalStore(
    subscribe,
    () => cache,
    () => fresh(CURRENT_RELEASE.version),
  );
}

export function setItemStatus(id: string, status: ItemStatus): void {
  persist({ ...cache, statuses: { ...cache.statuses, [id]: status } });
}

export function setItemNote(id: string, note: string): void {
  persist({ ...cache, notes: { ...cache.notes, [id]: note } });
}

export function resetRun(version = CURRENT_RELEASE.version): void {
  persist(fresh(version));
}

export function triggerRollback(): void {
  persist({ ...cache, rollbackTriggered: true });
}

export function clearRollback(): void {
  persist({ ...cache, rollbackTriggered: false });
}

// ---------- Derived helpers ----------

export function itemsByPhase(phase: ChecklistPhase): ChecklistItem[] {
  return CHECKLIST.filter((c) => c.phase === phase);
}

export interface PhaseSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  pending: number;
  criticalFailed: number;
}

export function summarizePhase(
  phase: ChecklistPhase,
  statuses: Record<string, ItemStatus>,
): PhaseSummary {
  const items = itemsByPhase(phase);
  let passed = 0,
    failed = 0,
    skipped = 0,
    pending = 0,
    criticalFailed = 0;
  for (const it of items) {
    const s = statuses[it.id] ?? "pending";
    if (s === "passed") passed++;
    else if (s === "failed") {
      failed++;
      if (it.severity === "critical") criticalFailed++;
    } else if (s === "skipped") skipped++;
    else pending++;
  }
  return { total: items.length, passed, failed, skipped, pending, criticalFailed };
}

/**
 * Suggested rollback target — the most recent enterprise-certified release
 * strictly older than the current one.
 */
export function suggestedRollbackTarget(): ReleaseEntry | undefined {
  const idx = RELEASE_HISTORY.findIndex(
    (r) => r.version === CURRENT_RELEASE.version,
  );
  for (let i = idx - 1; i >= 0; i--) {
    const r = RELEASE_HISTORY[i];
    if (r.certification === "enterprise-certified") return r;
  }
  return undefined;
}
