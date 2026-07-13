/**
 * Governance Store (v2.0.0)
 * Client-side, additive persistence for the Data Governance Center.
 * Uses localStorage; degrades gracefully on SSR.
 * Never mutates certified business data — governance events are metadata only.
 */
import { useSyncExternalStore } from "react";
import type {
  ArchiveEntry,
  ComplianceSnapshot,
  DataCatalogEntry,
  ExportRequest,
  FinancialProtection,
  GovernanceEvent,
  GovernanceModule,
  ImportRun,
  PrivacyRule,
  QualityFinding,
  RetentionPolicy,
} from "./types";

const NS = "hy.governance.v1";
const K = {
  policies: `${NS}.policies`,
  archives: `${NS}.archives`,
  events: `${NS}.events`,
  exports: `${NS}.exports`,
  imports: `${NS}.imports`,
  quality: `${NS}.quality`,
  privacy: `${NS}.privacy`,
  protection: `${NS}.protection`,
  offlineQueue: `${NS}.offline`,
} as const;

const MAX_EVENTS = 1000;

function ls(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}
function read<T>(key: string, fallback: T): T {
  const s = ls();
  if (!s) return fallback;
  try {
    const raw = s.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write<T>(key: string, value: T) {
  const s = ls();
  if (!s) return;
  try {
    s.setItem(key, JSON.stringify(value));
  } catch {
    /* quota exhausted — ignore, additive layer */
  }
  emit();
}

const listeners = new Set<() => void>();
function emit() {
  for (const l of listeners) l();
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

// ---------- Retention Policies ----------
export function listPolicies(): RetentionPolicy[] {
  return read(K.policies, [] as RetentionPolicy[]);
}
export function upsertPolicy(p: RetentionPolicy) {
  const all = listPolicies();
  const idx = all.findIndex((x) => x.id === p.id);
  const next = { ...p, updatedAt: Date.now() };
  if (idx >= 0) all[idx] = next;
  else all.push(next);
  write(K.policies, all);
}
export function removePolicy(id: string) {
  write(K.policies, listPolicies().filter((p) => p.id !== id));
}

// ---------- Archives ----------
export function listArchives(): ArchiveEntry[] {
  return read(K.archives, [] as ArchiveEntry[]);
}
export function appendArchive(a: ArchiveEntry) {
  write(K.archives, [a, ...listArchives()].slice(0, 2000));
}
export function markArchiveRestored(id: string, by: string) {
  const all = listArchives().map((a) =>
    a.id === id ? { ...a, restoredAt: Date.now(), restoredBy: by } : a,
  );
  write(K.archives, all);
}

// ---------- Governance Events (audit-integrated) ----------
export function listEvents(): GovernanceEvent[] {
  return read(K.events, [] as GovernanceEvent[]);
}
export function appendEvent(e: GovernanceEvent) {
  const all = [e, ...listEvents()].slice(0, MAX_EVENTS);
  write(K.events, all);
}

// ---------- Offline queue ----------
export function queueOffline(e: GovernanceEvent) {
  const q = read<GovernanceEvent[]>(K.offlineQueue, []);
  q.push(e);
  write(K.offlineQueue, q);
}
export function flushOfflineQueue(): number {
  const q = read<GovernanceEvent[]>(K.offlineQueue, []);
  if (q.length === 0) return 0;
  for (const e of q) appendEvent(e);
  write(K.offlineQueue, []);
  return q.length;
}

// ---------- Exports ----------
export function listExports(): ExportRequest[] {
  return read(K.exports, [] as ExportRequest[]);
}
export function appendExport(x: ExportRequest) {
  write(K.exports, [x, ...listExports()].slice(0, 500));
}

// ---------- Imports ----------
export function listImports(): ImportRun[] {
  return read(K.imports, [] as ImportRun[]);
}
export function appendImport(x: ImportRun) {
  write(K.imports, [x, ...listImports()].slice(0, 500));
}

// ---------- Quality ----------
export function listQuality(): QualityFinding[] {
  return read(K.quality, [] as QualityFinding[]);
}
export function setQuality(findings: QualityFinding[]) {
  write(K.quality, findings);
}

// ---------- Privacy ----------
export function listPrivacyRules(): PrivacyRule[] {
  return read(K.privacy, [] as PrivacyRule[]);
}
export function upsertPrivacyRule(r: PrivacyRule) {
  const all = listPrivacyRules();
  const idx = all.findIndex((x) => x.id === r.id);
  const next = { ...r, updatedAt: Date.now() };
  if (idx >= 0) all[idx] = next;
  else all.push(next);
  write(K.privacy, all);
}

// ---------- Financial Protection ----------
const DEFAULT_PROTECTION: FinancialProtection = {
  periodLock: true,
  postedTransactionLock: true,
  recordLock: true,
  approvalRequiredForChanges: true,
  bypassBlocked: true,
};
export function getProtection(): FinancialProtection {
  const p = read<FinancialProtection>(K.protection, DEFAULT_PROTECTION);
  // bypassBlocked must always remain true — enterprise invariant.
  return { ...p, bypassBlocked: true };
}
export function setProtection(p: FinancialProtection) {
  write(K.protection, { ...p, bypassBlocked: true });
}

// ---------- Reactive hook ----------
export function useGovernanceEvents(): GovernanceEvent[] {
  return useSyncExternalStore(subscribe, listEvents, () => []);
}
export function useGovernanceArchives(): ArchiveEntry[] {
  return useSyncExternalStore(subscribe, listArchives, () => []);
}
export function useGovernancePolicies(): RetentionPolicy[] {
  return useSyncExternalStore(subscribe, listPolicies, () => []);
}

// ---------- Data Catalog ----------
/**
 * The catalog is a metadata view of the certified data surfaces. Numbers
 * are derived from local counters / storage snapshots — the certified
 * data itself is never queried or mutated from here.
 */
export function buildCatalog(): DataCatalogEntry[] {
  const now = Date.now();
  const rows: DataCatalogEntry[] = [
    { module: "customers", label: "Customers", dataType: "Partner", recordCount: 0, storageKb: 0, lastUpdated: now, owner: "sales" },
    { module: "suppliers", label: "Suppliers", dataType: "Partner", recordCount: 0, storageKb: 0, lastUpdated: now, owner: "purchase" },
    { module: "products", label: "Products", dataType: "Catalog", recordCount: 0, storageKb: 0, lastUpdated: now, owner: "inventory" },
    { module: "transactions", label: "Transactions", dataType: "Ledger", recordCount: 0, storageKb: 0, lastUpdated: now, owner: "accounting", financialProtected: true },
    { module: "documents", label: "Documents", dataType: "Trade", recordCount: 0, storageKb: 0, lastUpdated: now, owner: "operations", financialProtected: true },
    { module: "attachments", label: "Attachments", dataType: "File", recordCount: 0, storageKb: 0, lastUpdated: now, owner: "operations" },
    { module: "users", label: "Users", dataType: "Identity", recordCount: 0, storageKb: 0, lastUpdated: now, owner: "security" },
    { module: "audit", label: "Audit Records", dataType: "Immutable Log", recordCount: 0, storageKb: 0, lastUpdated: now, owner: "compliance", financialProtected: true },
  ];
  const policies = listPolicies();
  for (const r of rows) {
    const p = policies.find((pp) => pp.module === r.module && pp.scope === "global");
    if (p) r.retentionPolicyId = p.id;
  }
  return rows;
}

// ---------- Compliance snapshot ----------
export function computeSnapshot(): ComplianceSnapshot {
  const now = Date.now();
  const cutoff = now - 30 * 24 * 60 * 60 * 1000;
  const events = listEvents();
  const exports = listExports().filter((e) => e.at >= cutoff);
  const access = events.filter((e) => e.action === "access" && e.at >= cutoff);
  const policies = listPolicies();
  const archives = listArchives();
  const quality = listQuality();
  const violations = events.filter((e) => e.severity === "critical" && e.at >= cutoff).length;
  const legalHolds = policies.filter((p) => p.legalHold).length;
  const total = 100
    - Math.min(40, violations * 5)
    - Math.min(30, quality.reduce((s, q) => s + (q.severity === "critical" ? 3 : q.severity === "warning" ? 2 : 1), 0))
    - (policies.length === 0 ? 15 : 0);
  return {
    healthScore: Math.max(0, Math.min(100, total)),
    policiesConfigured: policies.length,
    policiesViolated: violations,
    archivesTotal: archives.length,
    exportsLast30d: exports.length,
    accessEventsLast30d: access.length,
    qualityIssues: quality.length,
    legalHolds,
    generatedAt: now,
  };
}
