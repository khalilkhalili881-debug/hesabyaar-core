/**
 * Enterprise Feature Flags & Kill-Switch Registry (v2.0.9)
 *
 * Client-side, localStorage-backed feature flag store used by the release
 * rollback workflow. Every flag defaults to ON (matching certified behavior)
 * so disabling one is always a strict-subset degrade — never a functional
 * change to certified business logic.
 *
 * All flags are additive kill-switches: turning a flag OFF hides / disables
 * a v2.0.5+ enhancement so operators can safely fall back to the last known
 * good behavior without a code rollback. Consumers read flags via
 * `useFeatureFlag(id)` and gate optional UI/behavior with `if (enabled)`.
 */
import { useSyncExternalStore } from "react";

export type FeatureFlagRisk = "low" | "medium" | "high";
export type FeatureFlagScope =
  | "ui"
  | "reporting"
  | "governance"
  | "analytics"
  | "automation";

export interface FeatureFlagDefinition {
  id: string;
  label: string;
  description: string;
  scope: FeatureFlagScope;
  addedIn: string; // release version
  risk: FeatureFlagRisk;
  /** Killing this flag reverts to the behavior of this earlier release. */
  fallbackVersion: string;
}

/**
 * Registry of runtime-toggleable enhancements shipped after v2.0.0.
 * Certified business functionality (accounting, RLS, sync) is deliberately
 * NOT gated here — it must never be disabled.
 */
export const FEATURE_FLAGS: FeatureFlagDefinition[] = [
  {
    id: "analytics.executive-panels",
    label: "Executive Analytics Panels",
    description:
      "Recharts-based Revenue Trend, Cash Flow and AR Aging panels on the dashboard.",
    scope: "analytics",
    addedIn: "2.0.5",
    risk: "low",
    fallbackVersion: "2.0.4",
  },
  {
    id: "reporting.branded-shell",
    label: "Branded Report Shell",
    description:
      "Company header, footer, watermark and QR wrapper for reports. Disabling reverts to plain report layout.",
    scope: "reporting",
    addedIn: "2.0.5",
    risk: "medium",
    fallbackVersion: "2.0.4",
  },
  {
    id: "reporting.export-docx",
    label: "DOCX Export",
    description:
      "Microsoft Word export in the unified export menu. PDF/XLSX/CSV/Print remain always available.",
    scope: "reporting",
    addedIn: "2.0.5",
    risk: "low",
    fallbackVersion: "2.0.4",
  },
  {
    id: "governance.server-enforcement",
    label: "Server-Side Governance Enforcement UI",
    description:
      "Server-persisted retention & archive dashboard. Client-side governance remains available when disabled.",
    scope: "governance",
    addedIn: "2.0.3",
    risk: "medium",
    fallbackVersion: "2.0.2",
  },
  {
    id: "ui.dashboard-personalization",
    label: "Dashboard Personalization (Drag & Drop)",
    description:
      "@dnd-kit powered dashboard layout customization. Disable to lock the default layout.",
    scope: "ui",
    addedIn: "2.0.5",
    risk: "low",
    fallbackVersion: "2.0.4",
  },
  {
    id: "ui.hydration-guard",
    label: "Hydration Safety Framework",
    description:
      "ClientMountGuard + route-level Suspense fallbacks. Keep enabled unless a hydration regression is confirmed.",
    scope: "ui",
    addedIn: "2.0.4",
    risk: "high",
    fallbackVersion: "2.0.3",
  },
];

const STORAGE_KEY = "hy.release.feature-flags.v1";

type FlagState = Record<string, boolean>;

function defaults(): FlagState {
  const s: FlagState = {};
  for (const f of FEATURE_FLAGS) s[f.id] = true;
  return s;
}

function read(): FlagState {
  if (typeof window === "undefined") return defaults();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults();
    const parsed = JSON.parse(raw) as FlagState;
    return { ...defaults(), ...parsed };
  } catch {
    return defaults();
  }
}

let cache: FlagState = read();
const listeners = new Set<() => void>();

function emit() {
  cache = read();
  listeners.forEach((l) => l());
}

function persist(next: FlagState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* quota — non-fatal */
  }
  emit();
}

export function getFeatureFlags(): FlagState {
  return cache;
}

export function isFeatureEnabled(id: string): boolean {
  return cache[id] ?? true;
}

export function setFeatureFlag(id: string, enabled: boolean): void {
  const next = { ...cache, [id]: enabled };
  persist(next);
}

export function resetFeatureFlags(): void {
  persist(defaults());
}

/**
 * Bulk kill-switch — disables every non-certified enhancement. Use as the
 * fast rollback path when a post-deploy validation check fails.
 */
export function killAllFeatureFlags(): void {
  const off: FlagState = {};
  for (const f of FEATURE_FLAGS) off[f.id] = false;
  persist(off);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useFeatureFlags(): FlagState {
  return useSyncExternalStore(
    subscribe,
    () => cache,
    () => defaults(),
  );
}

export function useFeatureFlag(id: string): boolean {
  const flags = useFeatureFlags();
  return flags[id] ?? true;
}
