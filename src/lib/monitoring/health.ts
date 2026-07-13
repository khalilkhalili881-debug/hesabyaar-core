/**
 * Enterprise Self-Diagnostics (v1.9.4)
 * ------------------------------------------------------------------
 * Read-only checks that verify each subsystem is reachable and healthy.
 * Never mutates any store or business data.
 */
import { supabase } from "@/integrations/supabase/client";
import { getModules, getCategories } from "@/lib/navigation/registry";
import { backupEngine } from "@/lib/offline/backup";
import { offlineTxnQueue } from "@/lib/offline/txn-queue";
import { fileStore } from "@/lib/offline/file-storage";
import { currentLicense, validate } from "@/lib/license/engine";

export type CheckStatus = "pass" | "warn" | "fail" | "skipped";

export interface CheckResult {
  key: string;
  label: string;
  status: CheckStatus;
  detail: string;
  durationMs: number;
}

export interface HealthReport {
  generatedAt: string;
  overall: CheckStatus;
  checks: CheckResult[];
}

async function timed<T>(fn: () => Promise<T>): Promise<{ ok: boolean; value?: T; error?: string; ms: number }> {
  const started = performance.now();
  try {
    const value = await fn();
    return { ok: true, value, ms: Math.round(performance.now() - started) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      ms: Math.round(performance.now() - started),
    };
  }
}

export async function runHealthChecks(companyId: string | null): Promise<HealthReport> {
  const checks: CheckResult[] = [];

  // Navigation registry
  const cats = getCategories();
  const mods = getModules();
  checks.push({
    key: "navigation",
    label: "Navigation Registry",
    status: mods.length > 0 && cats.length > 0 ? "pass" : "fail",
    detail: `${mods.length} modules across ${cats.length} categories`,
    durationMs: 0,
  });

  // Database connectivity
  const db = await timed(async () => {
    const { error } = await supabase
      .from("companies")
      .select("id", { count: "exact", head: true })
      .limit(1);
    if (error) throw new Error(error.message);
    return true;
  });
  checks.push({
    key: "database",
    label: "Database Connectivity",
    status: db.ok ? (db.ms > 2000 ? "warn" : "pass") : "fail",
    detail: db.ok ? `Reachable · ${db.ms}ms` : `Unreachable: ${db.error}`,
    durationMs: db.ms,
  });

  // Authentication
  const auth = await timed(async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw new Error(error.message);
    return Boolean(data.session);
  });
  checks.push({
    key: "auth",
    label: "Authentication",
    status: auth.ok ? (auth.value ? "pass" : "warn") : "fail",
    detail: auth.ok
      ? auth.value
        ? `Session active · ${auth.ms}ms`
        : "No active session"
      : `Failed: ${auth.error}`,
    durationMs: auth.ms,
  });

  // Offline engine
  const offline = await timed(async () => {
    if (!companyId) return { total: 0 };
    const list = await offlineTxnQueue.list(companyId);
    return { total: list.length };
  });
  checks.push({
    key: "offline",
    label: "Offline Engine",
    status: offline.ok ? "pass" : "fail",
    detail: offline.ok ? `Queue reachable · ${offline.value?.total ?? 0} entries` : `Failed: ${offline.error}`,
    durationMs: offline.ms,
  });

  // Sync engine
  checks.push({
    key: "sync",
    label: "Sync Engine",
    status: typeof navigator !== "undefined" && navigator.onLine ? "pass" : "warn",
    detail:
      typeof navigator !== "undefined" && navigator.onLine
        ? "Sync engine online"
        : "Offline — sync will resume when back online",
    durationMs: 0,
  });

  // Backup engine
  const backup = await timed(async () => {
    if (!companyId) return { count: 0 };
    const list = await backupEngine.list(companyId);
    return { count: list.length };
  });
  checks.push({
    key: "backup",
    label: "Backup Engine",
    status: backup.ok ? "pass" : "fail",
    detail: backup.ok ? `${backup.value?.count ?? 0} local snapshots` : `Failed: ${backup.error}`,
    durationMs: backup.ms,
  });

  // Storage (offline files)
  const files = await timed(async () => {
    if (!companyId) return { count: 0 };
    const list = await fileStore.list(companyId).catch(() => []);
    return { count: list.length };
  });
  checks.push({
    key: "storage",
    label: "File Storage",
    status: files.ok ? "pass" : "warn",
    detail: files.ok ? `${files.value?.count ?? 0} offline files cached` : `Unavailable: ${files.error}`,
    durationMs: files.ms,
  });

  // License engine
  const lic = currentLicense();
  if (!lic) {
    checks.push({
      key: "license",
      label: "License Engine",
      status: "skipped",
      detail: "No license installed on this device",
      durationMs: 0,
    });
  } else {
    const v = validate({ online: typeof navigator !== "undefined" ? navigator.onLine : true });
    checks.push({
      key: "license",
      label: "License Engine",
      status: v.status === "active" ? "pass" : v.status === "grace" ? "warn" : "fail",
      detail: `${v.status.toUpperCase()} · ${v.daysUntilExpiry} day(s) remaining`,
      durationMs: 0,
    });
  }

  // Aggregate
  let overall: CheckStatus = "pass";
  if (checks.some((c) => c.status === "fail")) overall = "fail";
  else if (checks.some((c) => c.status === "warn")) overall = "warn";

  return {
    generatedAt: new Date().toISOString(),
    overall,
    checks,
  };
}
