/**
 * HesabYaar ERP v1.8.8 — License Engine
 * Local-first, additive license framework. Uses window.localStorage when
 * available and an in-memory fallback for SSR / restricted environments.
 * No certified business logic is affected by this module.
 */
import type {
  GracePeriodDays,
  Installation,
  LicenseAuditEvent,
  LicenseModuleEntitlement,
  LicensePlan,
  LicenseRecord,
  LicenseStatus,
  LicenseUsageSnapshot,
} from "./types";

const LS_LICENSE = "hy.license.v1";
const LS_INSTALL = "hy.license.installations.v1";
const LS_AUDIT = "hy.license.audit.v1";
const LS_USAGE = "hy.license.usage.v1";

const mem: Record<string, string> = {};

function storage() {
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  } catch {
    /* ignore */
  }
  return {
    getItem: (k: string) => (k in mem ? mem[k] : null),
    setItem: (k: string, v: string) => {
      mem[k] = v;
    },
    removeItem: (k: string) => {
      delete mem[k];
    },
  } as Storage;
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = storage().getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T) {
  try {
    storage().setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

// ---------- Integrity (FNV-1a 32-bit, opaque local signature) ----------
export function signatureOf(input: Omit<LicenseRecord, "signature">): string {
  const s = JSON.stringify(input);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return `sig_${h.toString(16).padStart(8, "0")}`;
}

export function verifyIntegrity(license: LicenseRecord): boolean {
  const { signature, ...rest } = license;
  return signatureOf(rest) === signature;
}

// ---------- Audit ----------
export function auditLog(): LicenseAuditEvent[] {
  return readJSON<LicenseAuditEvent[]>(LS_AUDIT, []);
}

function recordAudit(action: LicenseAuditEvent["action"], detail?: string, actor = "system") {
  const events = auditLog();
  events.unshift({
    id: `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    at: new Date().toISOString(),
    actor,
    action,
    detail,
  });
  writeJSON(LS_AUDIT, events.slice(0, 500));
}

// ---------- Installations ----------
export function listInstallations(): Installation[] {
  return readJSON<Installation[]>(LS_INSTALL, []);
}

export function registerInstallation(deviceLabel: string): Installation {
  const list = listInstallations();
  const now = new Date().toISOString();
  const installationId = `inst_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const inst: Installation = {
    installationId,
    deviceLabel: deviceLabel || "Unnamed Device",
    registeredAt: now,
    lastSeenAt: now,
    active: true,
  };
  list.unshift(inst);
  writeJSON(LS_INSTALL, list);
  recordAudit("installation_registered", `${deviceLabel} (${installationId})`);
  return inst;
}

export function revokeInstallation(installationId: string) {
  const list = listInstallations().map((i) =>
    i.installationId === installationId ? { ...i, active: false } : i,
  );
  writeJSON(LS_INSTALL, list);
  recordAudit("installation_revoked", installationId);
}

// ---------- Usage ----------
export function usage(): LicenseUsageSnapshot {
  return readJSON<LicenseUsageSnapshot>(LS_USAGE, {
    users: 1,
    branches: 1,
    lastValidatedAt: null,
    lastOnlineAt: null,
    offlineSinceDays: 0,
  });
}

export function recordUsage(patch: Partial<LicenseUsageSnapshot>) {
  writeJSON(LS_USAGE, { ...usage(), ...patch });
}

// ---------- License CRUD ----------
export function currentLicense(): LicenseRecord | null {
  return readJSON<LicenseRecord | null>(LS_LICENSE, null);
}

export interface ActivateLicenseInput {
  licenseId?: string;
  company: string;
  owner: string;
  plan: LicensePlan;
  activatedAt?: string;
  expiresAt?: string;
  maxUsers?: number;
  maxBranches?: number;
  modules?: LicenseModuleEntitlement[];
  gracePeriodDays?: GracePeriodDays;
  issuedBy?: string;
  notes?: string;
}

function defaultModules(): LicenseModuleEntitlement[] {
  return [
    { key: "accounting", label: "Accounting Engine", enabled: true },
    { key: "trade", label: "Trade & Invoicing", enabled: true },
    { key: "inventory", label: "Inventory & Warehouses", enabled: true },
    { key: "treasury", label: "Treasury & Cash", enabled: true },
    { key: "reports", label: "Reports & Analytics", enabled: true },
    { key: "partners", label: "Business Partners", enabled: true },
    { key: "offline", label: "Offline-First Platform", enabled: true },
    { key: "sync", label: "Enterprise Sync Engine", enabled: true },
    { key: "backup", label: "Backup & Disaster Recovery", enabled: true },
    { key: "multi-branch", label: "Multi-Branch Operations", enabled: false },
    { key: "multi-company", label: "Multi-Company Operations", enabled: false },
    { key: "api-access", label: "External API Access", enabled: false },
  ];
}

function defaultGraceForPlan(plan: LicensePlan): GracePeriodDays {
  switch (plan) {
    case "enterprise":
    case "self-hosted":
      return -1;
    case "cloud":
      return 7;
    case "offline":
      return 30;
    case "trial":
      return 15;
  }
}

export function activateLicense(input: ActivateLicenseInput, actor = "owner"): LicenseRecord {
  const now = new Date();
  const activatedAt = input.activatedAt ?? now.toISOString();
  const expiresAt =
    input.expiresAt ??
    new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString();
  const base: Omit<LicenseRecord, "signature"> = {
    licenseId: input.licenseId ?? `lic_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    company: input.company,
    owner: input.owner,
    plan: input.plan,
    activatedAt,
    expiresAt,
    maxUsers: input.maxUsers ?? (input.plan === "trial" ? 3 : 10),
    maxBranches: input.maxBranches ?? (input.plan === "enterprise" ? 50 : 3),
    modules: input.modules ?? defaultModules(),
    status: "active",
    gracePeriodDays: input.gracePeriodDays ?? defaultGraceForPlan(input.plan),
    installationId: listInstallations()[0]?.installationId ?? registerInstallation("Primary Device").installationId,
    issuedBy: input.issuedBy ?? "HesabYaar License Authority",
    notes: input.notes,
  };
  const record: LicenseRecord = { ...base, signature: signatureOf(base) };
  writeJSON(LS_LICENSE, record);
  recordAudit("activated", `${record.plan} for ${record.company}`, actor);
  recordUsage({ lastValidatedAt: now.toISOString(), lastOnlineAt: now.toISOString(), offlineSinceDays: 0 });
  return record;
}

export function deactivateLicense(actor = "owner") {
  const cur = currentLicense();
  if (!cur) return;
  const updated: LicenseRecord = { ...cur, status: "inactive" };
  const base = { ...updated } as Omit<LicenseRecord, "signature"> & { signature?: string };
  delete base.signature;
  const signed: LicenseRecord = { ...updated, signature: signatureOf(base) };
  writeJSON(LS_LICENSE, signed);
  recordAudit("deactivated", cur.licenseId, actor);
}

export function updateModule(key: string, enabled: boolean, actor = "owner") {
  const cur = currentLicense();
  if (!cur) return;
  const modules = cur.modules.map((m) => (m.key === key ? { ...m, enabled } : m));
  const next: Omit<LicenseRecord, "signature"> = { ...cur, modules };
  const signed: LicenseRecord = { ...next, signature: signatureOf(next) };
  writeJSON(LS_LICENSE, signed);
  recordAudit("module_toggled", `${key}=${enabled}`, actor);
}

export function changePlan(plan: LicensePlan, actor = "owner") {
  const cur = currentLicense();
  if (!cur) return;
  const next: Omit<LicenseRecord, "signature"> = {
    ...cur,
    plan,
    gracePeriodDays: defaultGraceForPlan(plan),
  };
  const signed: LicenseRecord = { ...next, signature: signatureOf(next) };
  writeJSON(LS_LICENSE, signed);
  recordAudit("plan_changed", `→ ${plan}`, actor);
}

// ---------- Validation ----------
export interface ValidationResult {
  ok: boolean;
  status: LicenseStatus;
  reason?: string;
  daysUntilExpiry: number;
  graceRemainingDays: number;
  offlineMode: boolean;
}

export function validate(options: { online?: boolean; actor?: string } = {}): ValidationResult {
  const online = options.online ?? (typeof navigator !== "undefined" ? navigator.onLine : true);
  const actor = options.actor ?? "system";
  const cur = currentLicense();
  const now = Date.now();
  if (!cur) {
    return { ok: false, status: "invalid", reason: "No license installed", daysUntilExpiry: 0, graceRemainingDays: 0, offlineMode: !online };
  }
  if (!verifyIntegrity(cur)) {
    recordAudit("tamper_detected", cur.licenseId, actor);
    return { ok: false, status: "invalid", reason: "License integrity failed", daysUntilExpiry: 0, graceRemainingDays: 0, offlineMode: !online };
  }
  const expiresAt = new Date(cur.expiresAt).getTime();
  const daysUntilExpiry = Math.floor((expiresAt - now) / (24 * 60 * 60 * 1000));
  const gracePeriod = cur.gracePeriodDays;
  const graceCap = gracePeriod === -1 ? Infinity : gracePeriod;
  const overdueDays = Math.max(0, -daysUntilExpiry);
  const graceRemainingDays = gracePeriod === -1 ? Infinity : Math.max(0, graceCap - overdueDays);

  let status: LicenseStatus = "active";
  let ok = true;
  let reason: string | undefined;

  if (daysUntilExpiry < 0) {
    if (overdueDays <= graceCap) {
      status = "grace";
      reason = `In grace period (${overdueDays}/${gracePeriod === -1 ? "∞" : gracePeriod} days)`;
      recordAudit("grace_started", reason, actor);
    } else {
      status = "expired";
      ok = false;
      reason = "License expired and grace period exhausted";
      recordAudit("expired", cur.licenseId, actor);
    }
  }

  const patch: Partial<LicenseUsageSnapshot> = {
    lastValidatedAt: new Date().toISOString(),
  };
  if (online) {
    patch.lastOnlineAt = new Date().toISOString();
    patch.offlineSinceDays = 0;
    recordAudit("validated_online", reason ?? "OK", actor);
  } else {
    const u = usage();
    patch.offlineSinceDays = (u.offlineSinceDays ?? 0) + 0; // caller advances the day counter separately
    recordAudit("validated_offline", reason ?? "OK", actor);
  }
  recordUsage(patch);

  // persist status transitions
  if (cur.status !== status) {
    const next: Omit<LicenseRecord, "signature"> = { ...cur, status };
    writeJSON(LS_LICENSE, { ...next, signature: signatureOf(next) });
  }

  const finite = Number.isFinite(graceRemainingDays) ? (graceRemainingDays as number) : 9999;
  return { ok, status, reason, daysUntilExpiry, graceRemainingDays: finite, offlineMode: !online };
}

// ---------- Helpers ----------
export function planLabel(plan: LicensePlan): string {
  return {
    cloud: "Cloud License",
    offline: "Offline License",
    enterprise: "Enterprise License",
    "self-hosted": "Self-hosted License",
    trial: "Trial License",
  }[plan];
}
