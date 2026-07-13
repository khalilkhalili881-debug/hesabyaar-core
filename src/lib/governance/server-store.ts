/**
 * Server-Side Governance Store (v2.0.3)
 *
 * Additive Supabase-backed persistence for the Data Governance Center.
 * All operations go through the browser Supabase client with the signed-in
 * user's session, so RLS + `has_company_role` guard every read and write.
 *
 * This module never touches certified financial data. It only creates,
 * reads and updates rows in the three additive governance tables:
 *   - governance_retention_policies
 *   - governance_archive_entries
 *   - governance_events
 *
 * The equivalent client-side (localStorage) store still exists and remains
 * the source of truth for offline UX. Server enforcement is layered on top.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// ---------- Types (mirror the migration) ----------
export type ServerRetentionUnit = "days" | "months" | "years" | "forever";
export type ServerGovernanceModule =
  | "customers"
  | "suppliers"
  | "products"
  | "transactions"
  | "documents"
  | "attachments"
  | "users"
  | "audit";

export interface ServerRetentionPolicy {
  id: string;
  company_id: string;
  module: ServerGovernanceModule | string;
  scope: "global" | "company" | "branch";
  scope_id: string | null;
  retention: number;
  unit: ServerRetentionUnit;
  archive_after_days: number | null;
  auto_cleanup: boolean;
  legal_hold: boolean;
  financial_protected: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServerArchiveEntry {
  id: string;
  company_id: string;
  module: string;
  record_id: string;
  record_label: string;
  reason: string | null;
  protected: boolean;
  archived_at: string;
  archived_by: string | null;
  restored_at: string | null;
  restored_by: string | null;
}

export interface ServerGovernanceEvent {
  id: string;
  company_id: string;
  actor: string | null;
  module: string;
  action: string;
  detail: string | null;
  ok: boolean;
  severity: "info" | "notice" | "warning" | "critical" | string;
  created_at: string;
}

const FINANCIAL_MODULES = new Set<string>(["transactions", "documents", "audit"]);
export const SERVER_ENFORCEMENT_ENABLED = true;

// ---------- Queries ----------
const K = {
  policies: (c: string) => ["gov-server", "policies", c] as const,
  archives: (c: string) => ["gov-server", "archives", c] as const,
  events: (c: string) => ["gov-server", "events", c] as const,
};

// Cast supabase to any-like for the additive tables that live outside the
// generated Database type. We keep the shape narrow via the interfaces above.
type AnySb = ReturnType<typeof supabase.from>;
function tbl(name: string): AnySb {
  return (supabase as unknown as { from: (t: string) => AnySb }).from(name);
}

export function useServerPolicies(companyId: string | null) {
  return useQuery({
    queryKey: K.policies(companyId ?? "none"),
    enabled: !!companyId,
    queryFn: async (): Promise<ServerRetentionPolicy[]> => {
      const { data, error } = await tbl("governance_retention_policies")
        .select("*")
        .eq("company_id", companyId!)
        .order("module", { ascending: true });
      if (error) throw error;
      return (data ?? []) as ServerRetentionPolicy[];
    },
  });
}

export function useServerArchives(companyId: string | null) {
  return useQuery({
    queryKey: K.archives(companyId ?? "none"),
    enabled: !!companyId,
    queryFn: async (): Promise<ServerArchiveEntry[]> => {
      const { data, error } = await tbl("governance_archive_entries")
        .select("*")
        .eq("company_id", companyId!)
        .order("archived_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return (data ?? []) as ServerArchiveEntry[];
    },
  });
}

export function useServerEvents(companyId: string | null) {
  return useQuery({
    queryKey: K.events(companyId ?? "none"),
    enabled: !!companyId,
    queryFn: async (): Promise<ServerGovernanceEvent[]> => {
      const { data, error } = await tbl("governance_events")
        .select("*")
        .eq("company_id", companyId!)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as ServerGovernanceEvent[];
    },
  });
}

// ---------- Mutations ----------
export interface UpsertPolicyInput {
  company_id: string;
  module: string;
  scope?: "global" | "company" | "branch";
  scope_id?: string | null;
  retention: number;
  unit: ServerRetentionUnit;
  archive_after_days?: number | null;
  auto_cleanup?: boolean;
  legal_hold?: boolean;
  financial_protected?: boolean;
}

export function useUpsertServerPolicy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpsertPolicyInput) => {
      const financialProtected =
        input.financial_protected ?? FINANCIAL_MODULES.has(input.module);
      const payload = {
        company_id: input.company_id,
        module: input.module,
        scope: input.scope ?? "company",
        scope_id: input.scope_id ?? null,
        retention: input.retention,
        unit: input.unit,
        archive_after_days: input.archive_after_days ?? null,
        auto_cleanup: financialProtected ? false : (input.auto_cleanup ?? false),
        legal_hold: input.legal_hold ?? false,
        financial_protected: financialProtected,
      };
      const { data, error } = await tbl("governance_retention_policies")
        .upsert(payload, { onConflict: "company_id,module,scope,scope_id" })
        .select("*")
        .single();
      if (error) throw error;
      return data as ServerRetentionPolicy;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: K.policies(vars.company_id) });
      qc.invalidateQueries({ queryKey: K.events(vars.company_id) });
    },
  });
}

export function useDeleteServerPolicy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; company_id: string }) => {
      const { error } = await tbl("governance_retention_policies")
        .delete()
        .eq("id", params.id);
      if (error) throw error;
      return true;
    },
    onSuccess: (_r, vars) => qc.invalidateQueries({ queryKey: K.policies(vars.company_id) }),
  });
}

export interface ArchiveInput {
  company_id: string;
  module: string;
  record_id: string;
  record_label: string;
  reason?: string;
}

export function useArchiveServerRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ArchiveInput) => {
      const { data, error } = await (supabase as unknown as {
        rpc: (name: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
      }).rpc("governance_archive_record", {
        _company: input.company_id,
        _module: input.module,
        _record_id: input.record_id,
        _record_label: input.record_label,
        _reason: input.reason ?? null,
        _protected: false,
      });
      if (error) throw new Error(error.message);
      return data as ServerArchiveEntry;
    },
    onSuccess: (_r, vars) => {
      qc.invalidateQueries({ queryKey: K.archives(vars.company_id) });
      qc.invalidateQueries({ queryKey: K.events(vars.company_id) });
    },
  });
}

export function useRestoreServerArchive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: string; company_id: string }) => {
      const { data, error } = await (supabase as unknown as {
        rpc: (name: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
      }).rpc("governance_restore_archive", { _archive: params.id });
      if (error) throw new Error(error.message);
      return data as ServerArchiveEntry;
    },
    onSuccess: (_r, vars) => {
      qc.invalidateQueries({ queryKey: K.archives(vars.company_id) });
      qc.invalidateQueries({ queryKey: K.events(vars.company_id) });
    },
  });
}

export interface LogEventInput {
  company_id: string;
  module: string;
  action: string;
  detail?: string;
  ok?: boolean;
  severity?: "info" | "notice" | "warning" | "critical";
}

export function useLogServerEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: LogEventInput) => {
      const { data, error } = await (supabase as unknown as {
        rpc: (name: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
      }).rpc("governance_log_event", {
        _company: input.company_id,
        _module: input.module,
        _action: input.action,
        _detail: input.detail ?? null,
        _ok: input.ok ?? true,
        _severity: input.severity ?? "info",
      });
      if (error) throw new Error(error.message);
      return data as ServerGovernanceEvent;
    },
    onSuccess: (_r, vars) => qc.invalidateQueries({ queryKey: K.events(vars.company_id) }),
  });
}

// ---------- Compliance helpers ----------

/**
 * Compute a server-side compliance snapshot from the queried lists.
 * Pure function — no side effects, safe to call from any renderer.
 */
export function computeServerSnapshot(input: {
  policies: ServerRetentionPolicy[];
  archives: ServerArchiveEntry[];
  events: ServerGovernanceEvent[];
}) {
  const now = Date.now();
  const cutoff = now - 30 * 24 * 60 * 60 * 1000;
  const recent = input.events.filter((e) => new Date(e.created_at).getTime() >= cutoff);
  const critical = recent.filter((e) => e.severity === "critical").length;
  const legalHolds = input.policies.filter((p) => p.legal_hold).length;
  const financialCovered = input.policies.filter((p) => p.financial_protected).length;
  const restoredArchives = input.archives.filter((a) => !!a.restored_at).length;
  const score = Math.max(
    0,
    Math.min(
      100,
      100 -
        Math.min(40, critical * 5) -
        (input.policies.length === 0 ? 15 : 0) -
        (financialCovered === 0 ? 10 : 0),
    ),
  );
  return {
    healthScore: score,
    policyCount: input.policies.length,
    financialCovered,
    legalHolds,
    archives: input.archives.length,
    restoredArchives,
    eventsLast30d: recent.length,
    criticalLast30d: critical,
    generatedAt: now,
  };
}
