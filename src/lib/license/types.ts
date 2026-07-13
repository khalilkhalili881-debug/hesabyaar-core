/**
 * HesabYaar ERP v1.8.8 — Offline License & Enterprise Resilience System
 * License domain types. Additive presentation/storage layer only.
 * No certified business logic depends on these types.
 */

export type LicensePlan =
  | "cloud"
  | "offline"
  | "enterprise"
  | "self-hosted"
  | "trial";

export type LicenseStatus =
  | "active"
  | "grace"
  | "expired"
  | "invalid"
  | "inactive";

export type GracePeriodDays = 7 | 15 | 30 | -1; // -1 = unlimited (enterprise/self-hosted)

export interface LicenseModuleEntitlement {
  key: string;
  label: string;
  enabled: boolean;
}

export interface LicenseRecord {
  licenseId: string;
  company: string;
  owner: string;
  plan: LicensePlan;
  activatedAt: string; // ISO
  expiresAt: string;   // ISO
  maxUsers: number;
  maxBranches: number;
  modules: LicenseModuleEntitlement[];
  status: LicenseStatus;
  gracePeriodDays: GracePeriodDays;
  installationId: string;
  signature: string; // opaque integrity signature (local FNV-1a based)
  issuedBy: string;
  notes?: string;
}

export interface LicenseUsageSnapshot {
  users: number;
  branches: number;
  lastValidatedAt: string | null;
  lastOnlineAt: string | null;
  offlineSinceDays: number;
}

export interface LicenseAuditEvent {
  id: string;
  at: string;
  actor: string;
  action:
    | "activated"
    | "deactivated"
    | "validated_online"
    | "validated_offline"
    | "grace_started"
    | "grace_extended"
    | "expired"
    | "plan_changed"
    | "module_toggled"
    | "installation_registered"
    | "installation_revoked"
    | "tamper_detected";
  detail?: string;
}

export interface Installation {
  installationId: string;
  deviceLabel: string;
  registeredAt: string;
  lastSeenAt: string;
  active: boolean;
}
