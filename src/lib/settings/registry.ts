/**
 * Enterprise Settings & Configuration Center (v1.9.9)
 * ------------------------------------------------------
 * Additive configuration layer. Persists to localStorage only.
 * Never modifies certified accounting / posting / API contracts.
 */
import { capture } from "@/lib/audit/capture";

export type SettingsCategorySlug =
  | "general"
  | "company"
  | "branches"
  | "users"
  | "roles"
  | "security"
  | "authentication"
  | "notifications"
  | "offline"
  | "sync"
  | "backup"
  | "storage"
  | "license"
  | "workflow"
  | "audit"
  | "release"
  | "appearance"
  | "localization";

export interface SettingsCategoryMeta {
  slug: SettingsCategorySlug;
  title: string;
  emoji: string;
  tagline: string;
  group: "Organization" | "People & Access" | "Security" | "Operations" | "Platform" | "Experience";
  linksTo?: string;
  readOnly?: boolean;
}

export const SETTINGS_CATEGORIES: SettingsCategoryMeta[] = [
  { slug: "general",        emoji: "⚙️",  group: "Organization",   title: "General",         tagline: "Application name, language, timezone, formats and defaults." },
  { slug: "company",        emoji: "🏢",  group: "Organization",   title: "Company",         tagline: "Company profile, fiscal year, tax settings and defaults." },
  { slug: "branches",       emoji: "🏬",  group: "Organization",   title: "Branches",        tagline: "Branch registry, status and per-branch defaults." },
  { slug: "localization",   emoji: "🌐",  group: "Organization",   title: "Localization",    tagline: "Language, currency, date, number and time-zone formats." },

  { slug: "users",          emoji: "👥",  group: "People & Access",title: "Users",           tagline: "Users, invitations, status and access history." },
  { slug: "roles",          emoji: "🛡️",  group: "People & Access",title: "Roles & Permissions", tagline: "Visual role matrix — module × action permissions." },

  { slug: "security",       emoji: "🔐",  group: "Security",       title: "Security",        tagline: "Password policy, session timeout, lockout and OTP rules." },
  { slug: "authentication", emoji: "🔑",  group: "Security",       title: "Authentication",  tagline: "Login methods, mobile/email verification, OTP providers.", linksTo: "/administration/authentication" },
  { slug: "audit",          emoji: "📜",  group: "Security",       title: "Audit",           tagline: "Audit retention, event scope and export permissions." },

  { slug: "notifications",  emoji: "🔔",  group: "Operations",     title: "Notifications",   tagline: "Categories, delivery rules, alerts and announcements.", linksTo: "/administration/notifications" },
  { slug: "offline",        emoji: "🛰️",  group: "Operations",     title: "Offline",         tagline: "Offline mode, local storage and queue limits.", linksTo: "/administration/offline" },
  { slug: "sync",           emoji: "🔄",  group: "Operations",     title: "Synchronization", tagline: "Auto-sync, intervals, retries and conflict handling.", linksTo: "/administration/sync" },
  { slug: "backup",         emoji: "💾",  group: "Operations",     title: "Backup",          tagline: "Backup schedule, retention, scope and restore access.", linksTo: "/administration/backup" },
  { slug: "storage",        emoji: "🗄️",  group: "Operations",     title: "Storage",         tagline: "Local file storage, quotas and retention.", linksTo: "/administration/files" },
  { slug: "workflow",       emoji: "🧩",  group: "Operations",     title: "Workflow",        tagline: "Approval rules, escalation and approvers.", linksTo: "/administration/workflow" },

  { slug: "license",        emoji: "📄",  group: "Platform",       title: "License",         tagline: "License status, expiry, devices and modules.", linksTo: "/administration/license", readOnly: true },
  { slug: "release",        emoji: "🚀",  group: "Platform",       title: "Release Management", tagline: "Version registry, build metadata and release history.", linksTo: "/administration/about", readOnly: true },

  { slug: "appearance",     emoji: "🎨",  group: "Experience",     title: "Appearance",      tagline: "Theme, density, layout and branding." },
];

// ────────────────────────────────────────────────────────────────────────────
// General settings (persisted locally)
// ────────────────────────────────────────────────────────────────────────────

export interface GeneralSettings {
  applicationName: string;
  companyName: string;
  defaultLanguage: "en" | "fa" | "ps";
  timeZone: string;
  dateFormat: "YYYY-MM-DD" | "DD/MM/YYYY" | "MM/DD/YYYY" | "DD MMM YYYY";
  numberFormat: "1,234.56" | "1.234,56" | "1 234.56" | "1,23,456.78";
  decimalPrecision: 0 | 2 | 3 | 4;
  defaultCurrency: string;
}

export const DEFAULT_GENERAL: GeneralSettings = {
  applicationName: "eKhata ERP",
  companyName: "",
  defaultLanguage: "en",
  timeZone: "Asia/Kabul",
  dateFormat: "YYYY-MM-DD",
  numberFormat: "1,234.56",
  decimalPrecision: 2,
  defaultCurrency: "AFN",
};

export interface AppearanceSettings {
  theme: "light" | "dark" | "system";
  density: "comfortable" | "compact";
  layout: "sidebar" | "top-nav";
  accentColor: "blue" | "indigo" | "emerald" | "amber" | "rose";
  showBranding: boolean;
}

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  theme: "system",
  density: "comfortable",
  layout: "sidebar",
  accentColor: "indigo",
  showBranding: true,
};

// ────────────────────────────────────────────────────────────────────────────
// Roles & Permissions Matrix
// ────────────────────────────────────────────────────────────────────────────

export type RoleSlug =
  | "owner"
  | "sysadmin"
  | "admin"
  | "manager"
  | "accountant"
  | "sales"
  | "purchase"
  | "inventory"
  | "cashier"
  | "auditor";

export interface RoleMeta {
  slug: RoleSlug;
  label: string;
  description: string;
  locked?: boolean;
}

export const ROLES: RoleMeta[] = [
  { slug: "owner",      label: "Owner",              description: "Full unrestricted control.", locked: true },
  { slug: "sysadmin",   label: "System Administrator", description: "Configurable platform administration." },
  { slug: "admin",      label: "Administrator",      description: "Operational administration of a company." },
  { slug: "manager",    label: "Manager",            description: "Approve and review; limited configuration." },
  { slug: "accountant", label: "Accountant",         description: "Ledger and posting duties." },
  { slug: "sales",      label: "Sales",              description: "Sales trade documents and CRM." },
  { slug: "purchase",   label: "Purchase",           description: "Purchase trade documents." },
  { slug: "inventory",  label: "Inventory",          description: "Warehouses, stock, transfers, counts." },
  { slug: "cashier",    label: "Cashier",            description: "Treasury cash receipts and payments." },
  { slug: "auditor",    label: "Auditor",            description: "Read-only cross-module review + exports." },
];

export type PermissionModule =
  | "accounting"
  | "sales"
  | "purchase"
  | "inventory"
  | "treasury"
  | "reports"
  | "workflow"
  | "audit"
  | "users"
  | "settings";

export type PermissionAction =
  | "view"
  | "create"
  | "edit"
  | "delete"
  | "approve"
  | "export"
  | "configure";

export const PERMISSION_MODULES: { slug: PermissionModule; label: string }[] = [
  { slug: "accounting", label: "Accounting" },
  { slug: "sales",      label: "Sales" },
  { slug: "purchase",   label: "Purchase" },
  { slug: "inventory",  label: "Inventory" },
  { slug: "treasury",   label: "Treasury" },
  { slug: "reports",    label: "Reports" },
  { slug: "workflow",   label: "Workflow" },
  { slug: "audit",      label: "Audit" },
  { slug: "users",      label: "Users" },
  { slug: "settings",   label: "Settings" },
];

export const PERMISSION_ACTIONS: PermissionAction[] = [
  "view", "create", "edit", "delete", "approve", "export", "configure",
];

export type PermissionMatrix = Record<RoleSlug, Record<PermissionModule, PermissionAction[]>>;

const ALL_ACTIONS: PermissionAction[] = [...PERMISSION_ACTIONS];
const VIEW_EXPORT: PermissionAction[] = ["view", "export"];
const CRUD: PermissionAction[] = ["view", "create", "edit", "delete"];
const CRUD_APPROVE: PermissionAction[] = [...CRUD, "approve"];

function fill(get: (m: PermissionModule) => PermissionAction[]): Record<PermissionModule, PermissionAction[]> {
  const out = {} as Record<PermissionModule, PermissionAction[]>;
  for (const m of PERMISSION_MODULES) out[m.slug] = get(m.slug);
  return out;
}

export const DEFAULT_PERMISSIONS: PermissionMatrix = {
  owner:      fill(() => ALL_ACTIONS),
  sysadmin:   fill(() => ALL_ACTIONS),
  admin:      fill((m) => (m === "settings" ? ["view", "configure"] : CRUD_APPROVE)),
  manager:    fill((m) => (m === "settings" ? ["view"] : m === "audit" ? VIEW_EXPORT : [...CRUD, "approve", "export"])),
  accountant: fill((m) => (m === "accounting" ? CRUD_APPROVE : m === "reports" ? VIEW_EXPORT : ["view"])),
  sales:      fill((m) => (m === "sales" ? CRUD : m === "reports" ? VIEW_EXPORT : ["view"])),
  purchase:   fill((m) => (m === "purchase" ? CRUD : m === "reports" ? VIEW_EXPORT : ["view"])),
  inventory:  fill((m) => (m === "inventory" ? CRUD : m === "reports" ? VIEW_EXPORT : ["view"])),
  cashier:    fill((m) => (m === "treasury" ? CRUD : ["view"])),
  auditor:    fill((m) => (m === "audit" ? VIEW_EXPORT : VIEW_EXPORT)),
};

// ────────────────────────────────────────────────────────────────────────────
// Security settings
// ────────────────────────────────────────────────────────────────────────────

export interface SecuritySettings {
  passwordMinLength: number;
  passwordRequireUppercase: boolean;
  passwordRequireNumber: boolean;
  passwordRequireSymbol: boolean;
  passwordExpiryDays: number;
  sessionIdleMinutes: number;
  sessionAbsoluteHours: number;
  lockAfterFailedLogins: number;
  lockDurationMinutes: number;
  requireOtpForAdmins: boolean;
  requireTrustedDevices: boolean;
  auditSecurityChanges: boolean;
}

export const DEFAULT_SECURITY: SecuritySettings = {
  passwordMinLength: 10,
  passwordRequireUppercase: true,
  passwordRequireNumber: true,
  passwordRequireSymbol: true,
  passwordExpiryDays: 180,
  sessionIdleMinutes: 30,
  sessionAbsoluteHours: 12,
  lockAfterFailedLogins: 8,
  lockDurationMinutes: 15,
  requireOtpForAdmins: true,
  requireTrustedDevices: false,
  auditSecurityChanges: true,
};

// ────────────────────────────────────────────────────────────────────────────
// Audit settings
// ────────────────────────────────────────────────────────────────────────────

export interface AuditSettings {
  retentionDays: number;
  captureLogins: boolean;
  captureConfigChanges: boolean;
  captureDataChanges: boolean;
  captureExports: boolean;
  allowCsvExport: boolean;
  exportRolesAllowed: RoleSlug[];
}

export const DEFAULT_AUDIT: AuditSettings = {
  retentionDays: 365,
  captureLogins: true,
  captureConfigChanges: true,
  captureDataChanges: true,
  captureExports: true,
  allowCsvExport: true,
  exportRolesAllowed: ["owner", "sysadmin", "auditor"],
};

// ────────────────────────────────────────────────────────────────────────────
// Persistence
// ────────────────────────────────────────────────────────────────────────────

const KEY_PREFIX = "hesabyaar.settings.v1";

function key(slug: string) {
  return `${KEY_PREFIX}.${slug}`;
}

function load<T>(slug: string, defaults: T): T {
  if (typeof localStorage === "undefined") return defaults;
  const raw = localStorage.getItem(key(slug));
  if (!raw) return defaults;
  try {
    return { ...defaults, ...(JSON.parse(raw) as T) };
  } catch {
    return defaults;
  }
}

function save<T>(slug: string, next: T, label: string) {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(key(slug), JSON.stringify(next));
  }
  try {
    capture({
      module: "administration",
      action: "settings-changed",
      description: `Updated ${label} settings`,
      severity: "notice",
    });
  } catch { /* audit optional */ }
}

export const loadGeneral = () => {
  const settings = load("general", DEFAULT_GENERAL);
  return settings.applicationName === "HesabYaar ERP" ? { ...settings, applicationName: DEFAULT_GENERAL.applicationName } : settings;
};
export const saveGeneral   = (v: GeneralSettings)   => save("general",     v, "General");

export const loadAppearance = () => load("appearance", DEFAULT_APPEARANCE);
export const saveAppearance = (v: AppearanceSettings) => save("appearance", v, "Appearance");

export const loadSecurityLocal = () => load("security", DEFAULT_SECURITY);
export const saveSecurityLocal = (v: SecuritySettings) => save("security", v, "Security");

export const loadAuditLocal = () => load("audit", DEFAULT_AUDIT);
export const saveAuditLocal = (v: AuditSettings) => save("audit", v, "Audit");

export const loadPermissions = () => load("permissions", DEFAULT_PERMISSIONS);
export const savePermissions = (v: PermissionMatrix) => save("permissions", v, "Roles & Permissions");

export function resetCategory(slug: SettingsCategorySlug) {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(key(slug));
  try {
    capture({
      module: "administration",
      action: "settings-changed",
      description: `Reset ${slug} settings to defaults`,
      severity: "warning",
    });
  } catch { /* noop */ }
}

export function findCategory(slug: string): SettingsCategoryMeta | undefined {
  return SETTINGS_CATEGORIES.find((c) => c.slug === slug);
}

export function permissionCoverage(matrix: PermissionMatrix, role: RoleSlug): number {
  const total = PERMISSION_MODULES.length * PERMISSION_ACTIONS.length;
  let granted = 0;
  for (const m of PERMISSION_MODULES) granted += (matrix[role]?.[m.slug] ?? []).length;
  return Math.round((granted / total) * 100);
}
