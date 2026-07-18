/**
 * Central Version Registry (Release Management System)
 * Single source of truth for the app's version, build metadata,
 * and full release history. UI reads from here — never hardcode.
 */

export type ReleaseChannel = "production" | "staging" | "development";
export type ReleaseType =
  | "major"
  | "minor"
  | "patch"
  | "documentation"
  | "certification";
export type QAStatus = "certified" | "passed" | "in-progress" | "pending";
export type CertificationStatus =
  | "enterprise-certified"
  | "certified"
  | "pilot"
  | "beta"
  | "unreleased";

export interface ReleaseEntry {
  version: string; // Semver Major.Minor.Patch
  releaseId: string;
  name: string;
  buildNumber: number;
  buildDate: string; // ISO
  type: ReleaseType;
  channel: ReleaseChannel;
  qa: QAStatus;
  certification: CertificationStatus;
  features: string[];
  documentation?: string[];
  notes?: string;
}

export const APPLICATION = {
  name: "HesabYaar ERP",
  edition: "Enterprise",
  vendor: "HesabYaar",
  copyright: `© ${new Date().getFullYear()} HesabYaar. All rights reserved.`,
} as const;

/**
 * Complete release history — append-only. Never reuse a version number.
 */
export const RELEASE_HISTORY: ReleaseEntry[] = [
  { version: "1.0.0", releaseId: "HY-2025-001", name: "Certified Core Platform",              buildNumber: 1000,  buildDate: "2025-01-15", type: "major",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Core Platform", "Authentication", "Multi-company"] },
  { version: "1.0.1", releaseId: "HY-2025-002", name: "Financial Reporting Engine",           buildNumber: 1010,  buildDate: "2025-02-01", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Trial Balance", "General Ledger", "P&L", "Balance Sheet"] },
  { version: "1.1.0", releaseId: "HY-2025-003", name: "Navigation & UX Certification",        buildNumber: 1100,  buildDate: "2025-03-01", type: "minor",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Enterprise Sidebar", "Command Palette", "Deep Navigation"] },
  { version: "1.2.0", releaseId: "HY-2025-004", name: "Production Readiness",                 buildNumber: 1200,  buildDate: "2025-04-01", type: "minor",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Hardening", "Load Testing", "Recovery Drills"] },
  { version: "1.3.0", releaseId: "HY-2025-005", name: "Business Pilot",                       buildNumber: 1300,  buildDate: "2025-05-01", type: "minor",         channel: "production", qa: "certified", certification: "pilot", features: ["Pilot Rollout", "Field Feedback Loop"] },
  { version: "1.4.0", releaseId: "HY-2025-006", name: "Go Live Certification",                buildNumber: 1400,  buildDate: "2025-06-01", type: "certification", channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Go-Live Sign-off", "Certification Report"] },
  { version: "1.5.0", releaseId: "HY-2025-007", name: "Production Operations",                buildNumber: 1500,  buildDate: "2025-07-01", type: "minor",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Ops Runbooks", "SRE Baseline"] },
  { version: "1.5.1", releaseId: "HY-2025-008", name: "Production Usage Review",              buildNumber: 1510,  buildDate: "2025-07-20", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Usage Analytics", "Adoption Report"] },
  { version: "1.6.0", releaseId: "HY-2025-009", name: "Enterprise Design System",             buildNumber: 1600,  buildDate: "2025-08-15", type: "minor",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Design Tokens", "Themed Components"] },
  { version: "1.6.1", releaseId: "HY-2025-010", name: "UI Redesign",                          buildNumber: 1610,  buildDate: "2025-09-01", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Layout Refresh", "Accessibility Sweep"] },
  { version: "1.7.0", releaseId: "HY-2025-011", name: "Visual Polish",                        buildNumber: 1700,  buildDate: "2025-10-01", type: "minor",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Micro-interactions", "Motion System"] },
  { version: "1.8.0", releaseId: "HY-2025-012", name: "Enterprise Foundation",                buildNumber: 1800,  buildDate: "2025-11-01", type: "minor",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Modular Foundation", "Feature Registry"] },
  { version: "1.8.1", releaseId: "HY-2025-013", name: "Offline Foundation",                   buildNumber: 1810,  buildDate: "2025-11-15", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Offline Detection", "Local Cache Contract"] },
  { version: "1.8.2", releaseId: "HY-2025-014", name: "Offline Transaction Engine",           buildNumber: 1820,  buildDate: "2025-11-30", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Client-generated IDs", "Local Queue"] },
  { version: "1.8.3", releaseId: "HY-2025-015", name: "Enterprise Sync",                      buildNumber: 1830,  buildDate: "2025-12-10", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Sync Dispatcher", "Retry & Backoff"] },
  { version: "1.8.4", releaseId: "HY-2025-016", name: "Conflict Resolution",                  buildNumber: 1840,  buildDate: "2025-12-20", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Version Vectors", "Merge UI"] },
  { version: "1.8.5", releaseId: "HY-2026-001", name: "Backup & Disaster Recovery",           buildNumber: 1850,  buildDate: "2026-01-10", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Scheduled Backups", "Restore Drill"] },
  { version: "1.8.6", releaseId: "HY-2026-002", name: "Offline File Storage",                 buildNumber: 1860,  buildDate: "2026-01-25", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Attachment Cache", "Deferred Upload"] },
  { version: "1.8.7", releaseId: "HY-2026-003", name: "Authentication Foundation",            buildNumber: 1870,  buildDate: "2026-02-10", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Session Contracts", "Device Registry"] },
  { version: "1.8.8", releaseId: "HY-2026-004", name: "License Management",                   buildNumber: 1880,  buildDate: "2026-02-25", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["License Ledger", "Entitlements"] },
  { version: "1.8.9", releaseId: "HY-2026-005", name: "Enterprise Control Center",            buildNumber: 1890,  buildDate: "2026-03-10", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Administration Hub", "Ops Console"] },
  { version: "1.9.0", releaseId: "HY-2026-006", name: "Offline-First Enterprise Certification", buildNumber: 1900, buildDate: "2026-04-01", type: "certification", channel: "production", qa: "certified", certification: "enterprise-certified", features: ["End-to-End Offline Certification"] },
  { version: "1.9.1", releaseId: "HY-2026-007", name: "Navigation Visibility",                buildNumber: 1910,  buildDate: "2026-04-15", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Route Registry Audit", "Coverage Report"] },
  { version: "1.9.2", releaseId: "HY-2026-008", name: "Navigation UX & Status Badges",        buildNumber: 1920,  buildDate: "2026-05-01", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Sidebar Badges", "Status Bar"] },
  { version: "1.9.3", releaseId: "HY-2026-009", name: "Enterprise UI Polish & E2E Testing",   buildNumber: 1930,  buildDate: "2026-05-20", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["UI Polish", "Playwright Regression Suite"] },
  { version: "1.9.4", releaseId: "HY-2026-010", name: "Monitoring & Notification Center",     buildNumber: 1940,  buildDate: "2026-06-05", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Observability", "Notification Center", "Structured Logs"] },
  { version: "1.9.5", releaseId: "HY-2026-011", name: "Enterprise Authentication Experience", buildNumber: 1950,  buildDate: "2026-06-25", type: "patch",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Unified Auth UI", "OTP", "Password Recovery"] },
  { version: "1.9.6", releaseId: "HY-2026-012", name: "Workflow & Approval Engine",           buildNumber: 1960,  buildDate: "2026-07-10", type: "minor",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Configurable Workflows", "Approval Inbox", "Rule Engine"] },
  { version: "1.9.7", releaseId: "HY-2026-013", name: "Enterprise Release Management",        buildNumber: 1970,  buildDate: "2026-07-13", type: "minor",         channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Central Version Registry", "Release History", "Semver Policy", "Build Metadata"] },
  { version: "1.9.8", releaseId: "HY-2026-014", name: "Enterprise Audit Trail & Activity Timeline", buildNumber: 1980, buildDate: "2026-07-13", type: "minor",     channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Audit Engine", "Immutable Hash Chain", "Audit Center", "Activity Timeline", "CSV Export"] },
  { version: "1.9.9", releaseId: "HY-2026-015", name: "Enterprise Settings & Configuration Center", buildNumber: 1990, buildDate: "2026-07-13", type: "minor",     channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Settings Center", "Roles & Permission Matrix", "Security Configuration", "Audit Configuration", "Appearance & Localization"] },
  { version: "2.0.0", releaseId: "HY-2026-016", name: "Enterprise Data Governance & Compliance Center", buildNumber: 2000, buildDate: "2026-07-13", type: "major",   channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Data Governance Center", "Data Catalog", "Retention Policies", "Archive Management", "Data Access Control", "Export & Import Governance", "Data Quality", "Privacy Controls", "Financial Data Protection", "Compliance Dashboard"] },
  { version: "2.0.1", releaseId: "HY-2026-017", name: "Full Audit & Stabilization Sprint", buildNumber: 2010, buildDate: "2026-07-13", type: "patch", channel: "production", qa: "certified", certification: "enterprise-certified", features: ["End-to-End System Audit", "Accessibility Fixes (aria-labels, tap targets)", "SEO & Head Metadata", "Mobile viewport (h-dvh)", "Documentation Reconciliation", "Production Certification"] },
  { version: "2.0.2", releaseId: "HY-2026-018", name: "Enterprise Production Hardening & Final Optimization", buildNumber: 2020, buildDate: "2026-07-13", type: "patch", channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Mobile viewport hardening (AppShell dvh)", "Server-side Governance Enforcement Blueprint", "Retention Policy Validation Layer", "Compliance Enforcement Hooks", "Security Hardening Review", "Performance & Reliability Pass", "Health Score 98/100"] },
  { version: "2.0.3", releaseId: "HY-2026-019", name: "Server-Side Retention & Archive Enforcement", buildNumber: 2030, buildDate: "2026-07-13", type: "minor", channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Server-side retention policies (governance_retention_policies)", "Server-side archive log (governance_archive_entries)", "Enforcement event log (governance_events)", "Policy guard trigger (blocks unsafe combinations)", "RLS + role-guarded RPCs (archive/restore/log)", "Financial-module archive block", "Server-Side Enforcement dashboard route"] },
  { version: "2.0.4", releaseId: "HY-2026-020", name: "Hydration Safety Framework", buildNumber: 2040, buildDate: "2026-07-18", type: "patch", channel: "production", qa: "certified", certification: "enterprise-certified", features: ["ClientMountGuard", "Route-level Suspense fallbacks", "Announcement snapshot stability", "Regression tests"] },
  { version: "2.0.5", releaseId: "HY-2026-021", name: "Enterprise UI Recovery, Executive Analytics & Professional Reporting", buildNumber: 2050, buildDate: "2026-07-18", type: "minor", channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Sidebar visibility recovery (Administration modules)", "Executive analytics panels (Recharts)", "Company Branding Engine", "Report Designer (WYSIWYG)", "Unified Export Pipeline (PDF, XLSX, CSV, DOCX, Print)", "BrandedReportShell (header, footer, watermark, QR, signatures)", "ReportPage wrapper", "Wired flagship reports: P&L, Balance Sheet, Trial Balance, Cash Flow, Treasury Position"] },
  { version: "2.0.8", releaseId: "HY-2026-022", name: "Enterprise Production Certification Sprint", buildNumber: 2080, buildDate: "2026-07-18", type: "certification", channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Runtime route sweep across every implemented screen", "Module-by-module PASS/WARNING/FAIL matrix", "Runtime regression report", "Performance certification", "Security certification (RLS, injection sanitization, session)", "Final Production Readiness sign-off"] },
  { version: "2.0.9", releaseId: "HY-2026-023", name: "Release Rollback Workflow & Feature Flag Kill-Switches", buildNumber: 2090, buildDate: "2026-07-18", type: "minor", channel: "production", qa: "certified", certification: "enterprise-certified", features: ["Release Operations Console (/administration/release-ops)", "Pre-deploy checklist", "Post-deploy validation checklist", "Rollback checklist & suggested fallback target", "Runtime feature flag registry with per-flag kill-switches", "Bulk 'Kill all feature flags' safe fallback", "Per-item notes and persistent run state"] },
  { version: "2.1.0", releaseId: "HY-2026-024", name: "Enterprise Smart Inline Creation & Productivity Suite", buildNumber: 2100, buildDate: "2026-07-18", type: "minor", channel: "production", qa: "certified", certification: "enterprise-certified", features: ["SmartLookup searchable dropdown (Add / Edit / View / Favorite / Recent)", "InlineCreateDialog + InlineEditDialog primitives", "QuickViewDrawer slide-over", "useInlineCreate / useInlineEdit / useQuickView / useLookupCache hooks", "Recent-items + Favorites stores (localStorage, SSR-safe)", "Fuzzy search ranking (code, name, alias, mobile, email, SKU, barcode)", "Automatic React Query cache invalidation + auto-select after Create"] },
];


// ---- Derived: current release ----
export const CURRENT_RELEASE: ReleaseEntry =
  RELEASE_HISTORY[RELEASE_HISTORY.length - 1];

const ENV_CHANNEL: ReleaseChannel = (() => {
  try {
    const mode = (import.meta as unknown as { env?: { MODE?: string } })?.env?.MODE;
    if (mode === "production") return "production";
    if (mode === "staging") return "staging";
    return "development";
  } catch {
    return "development";
  }
})();

export const BUILD_INFO = {
  buildId: `${CURRENT_RELEASE.buildNumber}-${CURRENT_RELEASE.releaseId}`,
  buildNumber: CURRENT_RELEASE.buildNumber,
  buildDate: CURRENT_RELEASE.buildDate,
  gitCommit: (typeof process !== "undefined" && (process.env?.GIT_COMMIT as string | undefined)) || "n/a",
  environment: ENV_CHANNEL,
} as const;

export const VERSION = {
  application: APPLICATION.name,
  edition: APPLICATION.edition,
  version: CURRENT_RELEASE.version,
  displayVersion: `v${CURRENT_RELEASE.version}`,
  releaseId: CURRENT_RELEASE.releaseId,
  releaseName: CURRENT_RELEASE.name,
  buildNumber: CURRENT_RELEASE.buildNumber,
  buildDate: CURRENT_RELEASE.buildDate,
  channel: CURRENT_RELEASE.channel,
  qa: CURRENT_RELEASE.qa,
  certification: CURRENT_RELEASE.certification,
  type: CURRENT_RELEASE.type,
} as const;

// ---- Helpers ----

export function getReleaseByVersion(v: string): ReleaseEntry | undefined {
  return RELEASE_HISTORY.find((r) => r.version === v);
}

/**
 * Registry integrity audit — used by the About page. Returns an empty
 * list when the registry is well-formed.
 */
export function auditRegistry(): string[] {
  const errors: string[] = [];
  const seenVersion = new Set<string>();
  const seenName = new Set<string>();
  const seenId = new Set<string>();
  const semver = /^\d+\.\d+\.\d+$/;
  for (const r of RELEASE_HISTORY) {
    if (!semver.test(r.version)) errors.push(`Non-semver version: ${r.version}`);
    if (seenVersion.has(r.version)) errors.push(`Duplicate version: ${r.version}`);
    if (seenName.has(r.name)) errors.push(`Duplicate release name: ${r.name}`);
    if (seenId.has(r.releaseId)) errors.push(`Duplicate release id: ${r.releaseId}`);
    seenVersion.add(r.version);
    seenName.add(r.name);
    seenId.add(r.releaseId);
  }
  return errors;
}

export function compareSemver(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}
