import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, WRITE_ROLES } from "@/lib/accounting/_helpers";

// ---------- Alert configs CRUD ----------
const CompanyId = z.object({ companyId: z.string().uuid() });

export const listAlertConfigs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CompanyId.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const { data: rows, error } = await context.supabase
      .from("alert_configs").select("*")
      .eq("company_id", data.companyId).is("deleted_at", null)
      .order("kind");
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

const UpsertConfig = z.object({
  id: z.string().uuid().optional(),
  companyId: z.string().uuid(),
  kind: z.string(),
  name: z.string().min(1),
  description: z.string().optional().nullable(),
  severity: z.enum(["info","warning","critical"]).default("warning"),
  threshold: z.number().nullable().optional(),
  comparison: z.enum(["gt","lt","gte","lte","eq"]).default("gt"),
  window_days: z.number().int().min(1).max(365).default(30),
  enabled: z.boolean().default(true),
  notify_inapp: z.boolean().default(true),
  notify_email: z.boolean().default(false),
  recipients: z.array(z.string()).default([]),
});
export const upsertAlertConfig = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpsertConfig.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const payload = {
      company_id: data.companyId,
      kind: data.kind as never,
      name: data.name, description: data.description ?? null,
      severity: data.severity, threshold: data.threshold ?? null,
      comparison: data.comparison, window_days: data.window_days,
      enabled: data.enabled, notify_inapp: data.notify_inapp,
      notify_email: data.notify_email, recipients: data.recipients,
      updated_by: context.userId,
    };
    if (data.id) {
      const { error } = await context.supabase.from("alert_configs").update(payload).eq("id", data.id);
      if (error) throw new Error(error.message);
      return { id: data.id };
    }
    const { data: ins, error } = await context.supabase
      .from("alert_configs").insert({ ...payload, created_by: context.userId }).select("id").single();
    if (error) throw new Error(error.message);
    return { id: ins.id };
  });

const DeleteId = z.object({ companyId: z.string().uuid(), id: z.string().uuid() });
export const deleteAlertConfig = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => DeleteId.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { error } = await context.supabase
      .from("alert_configs").update({ deleted_at: new Date().toISOString() })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ---------- Alert events ----------
export const listAlertEvents = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    status: z.enum(["open","acknowledged","resolved","dismissed","all"]).default("open"),
    limit: z.number().int().min(1).max(200).default(100),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    let q = context.supabase.from("alert_events").select("*")
      .eq("company_id", data.companyId).order("triggered_at", { ascending: false }).limit(data.limit);
    if (data.status !== "all") q = q.eq("status", data.status);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

const AckInput = z.object({ companyId: z.string().uuid(), id: z.string().uuid(), status: z.enum(["acknowledged","resolved","dismissed"]) });
export const setAlertStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => AckInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const now = new Date().toISOString();
    const patch: {
      status: "acknowledged" | "resolved" | "dismissed";
      acknowledged_at?: string; acknowledged_by?: string; resolved_at?: string;
    } = { status: data.status };
    if (data.status === "acknowledged") { patch.acknowledged_at = now; patch.acknowledged_by = context.userId; }
    if (data.status === "resolved") { patch.resolved_at = now; }
    const { error } = await context.supabase.from("alert_events").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ---------- Alert scan: runs all configured alerts against current metrics ----------
type ScanIssue = { kind: string; severity: "info"|"warning"|"critical"; title: string; message: string; metric?: number; threshold?: number };

const ScanInput = z.object({
  companyId: z.string().uuid(),
  branchId: z.string().uuid().optional().nullable(),
});
export const scanAlerts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ScanInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const branchId = data.branchId ?? undefined;

    const today = new Date();
    const iso = (d: Date) => d.toISOString().slice(0,10);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const prevMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const prevMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);

    // Load configs
    const { data: configs } = await context.supabase
      .from("alert_configs").select("*").eq("company_id", data.companyId)
      .eq("enabled", true).is("deleted_at", null);

    // Pull KPI snapshots
    const kpiCurrent = await context.supabase.rpc("fin_kpi_snapshot", {
      _company: data.companyId, _from: iso(monthStart), _to: iso(today), _branch: branchId as string | undefined,
    });
    const kpiPrev = await context.supabase.rpc("fin_kpi_snapshot", {
      _company: data.companyId, _from: iso(prevMonthStart), _to: iso(prevMonthEnd), _branch: branchId as string | undefined,
    });
    const cur = (kpiCurrent.data ?? {}) as Record<string, number>;
    const prev = (kpiPrev.data ?? {}) as Record<string, number>;

    const issues: ScanIssue[] = [];

    function issueOnce(kind: string, cfg: Record<string, unknown> | undefined, defaultSeverity: "warning"|"critical"|"info", title: string, message: string, metric?: number, threshold?: number) {
      const severity = ((cfg?.severity as "info"|"warning"|"critical") ?? defaultSeverity);
      issues.push({ kind, severity, title, message, metric, threshold });
    }

    const cfgByKind = new Map<string, Record<string, unknown>>();
    for (const c of (configs ?? [])) cfgByKind.set(c.kind as string, c as unknown as Record<string, unknown>);

    // Revenue drop
    if (prev.revenue && prev.revenue !== 0) {
      const pct = ((cur.revenue - prev.revenue) / Math.abs(prev.revenue)) * 100;
      const cfg = cfgByKind.get("revenue_drop");
      const threshold = cfg?.threshold != null ? Number(cfg.threshold) : 20;
      if (pct <= -threshold) {
        issueOnce("revenue_drop", cfg, "critical", "Revenue dropped",
          `Revenue decreased ${pct.toFixed(1)}% vs previous month.`, Math.abs(pct), threshold);
      }
    }
    // Expense spike
    if (prev.operating_expenses && prev.operating_expenses !== 0) {
      const pct = ((cur.operating_expenses - prev.operating_expenses) / Math.abs(prev.operating_expenses)) * 100;
      const cfg = cfgByKind.get("expense_spike");
      const threshold = cfg?.threshold != null ? Number(cfg.threshold) : 15;
      if (pct >= threshold) {
        issueOnce("expense_spike", cfg, "warning", "Expenses rising fast",
          `Operating expenses increased ${pct.toFixed(1)}% vs previous month.`, pct, threshold);
      }
    }
    // Low cash
    const cash = (cur.cash_position ?? 0) + (cur.bank_position ?? 0);
    const cashCfg = cfgByKind.get("low_cash");
    const cashThreshold = cashCfg?.threshold != null ? Number(cashCfg.threshold) : 0;
    if (cash < cashThreshold) {
      issueOnce("low_cash", cashCfg, "critical", "Low cash position",
        `Combined cash & bank position is ${cash.toFixed(2)} (threshold ${cashThreshold}).`, cash, cashThreshold);
    }
    // Negative cash flow (via treasury)
    const cf = await context.supabase.rpc("fin_cash_flow_summary", {
      _company: data.companyId, _from: iso(monthStart), _to: iso(today), _branch: branchId as string | undefined,
    });
    const cfRow = Array.isArray(cf.data) ? cf.data[0] : cf.data;
    if (cfRow && Number(cfRow.net) < 0) {
      const cfg = cfgByKind.get("negative_cashflow");
      issueOnce("negative_cashflow", cfg, "warning", "Negative cash flow",
        `Cash flow net is ${Number(cfRow.net).toFixed(2)} for the month.`, Number(cfRow.net));
    }
    // Low margin
    const gmCfg = cfgByKind.get("low_margin");
    const gmThreshold = gmCfg?.threshold != null ? Number(gmCfg.threshold) : 10;
    if (cur.gross_margin_pct !== undefined && cur.gross_margin_pct < gmThreshold && cur.revenue > 0) {
      issueOnce("low_margin", gmCfg, "warning", "Gross margin below target",
        `Gross margin ${cur.gross_margin_pct.toFixed(1)}% is below target of ${gmThreshold}%.`,
        cur.gross_margin_pct, gmThreshold);
    }
    // Low stock — count open alerts already
    const { count: lowStockCount } = await context.supabase
      .from("stock_alerts").select("*", { count: "exact", head: true })
      .eq("company_id", data.companyId).eq("status", "open")
      .in("alert_type", ["low_stock","out_of_stock"]);
    if ((lowStockCount ?? 0) > 0) {
      const cfg = cfgByKind.get("low_stock");
      issueOnce("low_stock", cfg, "warning", "Low / out-of-stock items",
        `${lowStockCount} item(s) currently below reorder level.`, lowStockCount ?? 0);
    }
    // Overdue receivables
    const { data: arRows } = await context.supabase
      .from("sales_invoices").select("balance_due, due_date")
      .eq("company_id", data.companyId).is("deleted_at", null)
      .in("status", ["invoiced","partially_invoiced"]).lt("due_date", iso(today));
    const arOverdue = (arRows ?? []).reduce((a, r) => a + Number(r.balance_due ?? 0), 0);
    if (arOverdue > 0) {
      const cfg = cfgByKind.get("overdue_receivable");
      const threshold = cfg?.threshold != null ? Number(cfg.threshold) : 0;
      if (arOverdue > threshold) {
        issueOnce("overdue_receivable", cfg, "warning", "Overdue receivables",
          `${arOverdue.toFixed(2)} outstanding past due date.`, arOverdue, threshold);
      }
    }
    // Overdue payables
    const { data: apRows } = await context.supabase
      .from("purchase_invoices").select("balance_due, due_date")
      .eq("company_id", data.companyId).is("deleted_at", null)
      .in("status", ["invoiced","partially_invoiced"]).lt("due_date", iso(today));
    const apOverdue = (apRows ?? []).reduce((a, r) => a + Number(r.balance_due ?? 0), 0);
    if (apOverdue > 0) {
      const cfg = cfgByKind.get("overdue_payable");
      const threshold = cfg?.threshold != null ? Number(cfg.threshold) : 0;
      if (apOverdue > threshold) {
        issueOnce("overdue_payable", cfg, "warning", "Overdue payables",
          `${apOverdue.toFixed(2)} owed past due date.`, apOverdue, threshold);
      }
    }

    // Insert new alert events (dedupe by title within last 24h)
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    let created = 0;
    for (const issue of issues) {
      const { data: existing } = await context.supabase
        .from("alert_events").select("id")
        .eq("company_id", data.companyId).eq("kind", issue.kind as never)
        .eq("status", "open").gte("triggered_at", since).maybeSingle();
      if (existing) continue;
      const cfg = cfgByKind.get(issue.kind);
      const { error } = await context.supabase.from("alert_events").insert({
        company_id: data.companyId,
        branch_id: branchId ?? null,
        config_id: (cfg?.id as string | undefined) ?? null,
        kind: issue.kind as never,
        severity: issue.severity,
        title: issue.title,
        message: issue.message,
        metric_value: issue.metric ?? null,
        threshold: issue.threshold ?? null,
      });
      if (!error) created += 1;
    }

    return { scanned: issues.length, created };
  });
