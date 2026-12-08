import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, WRITE_ROLES } from "./_helpers";
import { sanitizeSearchTerm } from "@/lib/query-safe";
import { writeAudit } from "./audit";
import { VOUCHER_TYPES } from "./voucher-series.functions";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");
const FREQS = ["daily", "weekly", "monthly", "quarterly", "yearly"] as const;

const LineInput = z.object({
  account_id: z.string().uuid(),
  debit: z.number().min(0).default(0),
  credit: z.number().min(0).default(0),
  currency_code: z.string().length(3).toUpperCase(),
  exchange_rate: z.number().positive().default(1),
  branch_id: z.string().uuid().nullable().optional(),
  cost_center: z.string().max(80).nullable().optional(),
  department: z.string().max(80).nullable().optional(),
  project: z.string().max(80).nullable().optional(),
  description: z.string().max(500).nullable().optional(),
}).refine((l) => (l.debit > 0 && l.credit === 0) || (l.credit > 0 && l.debit === 0), {
  message: "Each line must have exactly one of debit or credit > 0",
});

const HeaderInput = z.object({
  companyId: z.string().uuid(),
  branch_id: z.string().uuid().nullable().optional(),
  name: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().optional(),
  voucher_type: z.enum(VOUCHER_TYPES).default("general_journal"),
  currency_code: z.string().length(3).toUpperCase(),
  frequency: z.enum(FREQS),
  interval_count: z.number().int().min(1).default(1),
  start_date: isoDate,
  end_date: isoDate.nullable().optional(),
  next_run_date: isoDate.optional(),
  auto_post: z.boolean().default(true),
  require_approval: z.boolean().default(false),
  max_occurrences: z.number().int().min(1).nullable().optional(),
  narration_template: z.string().max(2000).nullable().optional(),
  reference_prefix: z.string().max(40).nullable().optional(),
  notify_user_ids: z.array(z.string().uuid()).default([]),
  lines: z.array(LineInput).min(2),
}).refine((v) => {
  const d = v.lines.reduce((s, l) => s + l.debit, 0);
  const c = v.lines.reduce((s, l) => s + l.credit, 0);
  return Math.abs(d - c) < 1e-6;
}, { message: "Recurring template not balanced: total debit must equal total credit" });

const UpdateInput = HeaderInput.and(z.object({ id: z.string().uuid() }));
const IdInput = z.object({ id: z.string().uuid(), companyId: z.string().uuid() });

const ListInput = z.object({
  companyId: z.string().uuid(),
  status: z.string().optional(),
  search: z.string().max(120).optional(),
  limit: z.number().int().min(1).max(500).default(100),
  offset: z.number().int().min(0).default(0),
});

export const listRecurringJournals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ListInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    let q = context.supabase.from("recurring_journals").select("*", { count: "exact" })
      .eq("company_id", data.companyId).is("deleted_at", null);
    if (data.status && data.status !== "all") q = q.eq("status", data.status as never);
    if (data.search) { const s = sanitizeSearchTerm(data.search); if (s) q = q.or(`name.ilike.%${s}%,description.ilike.%${s}%`); }
    const { data: rows, count, error } = await q
      .order("next_run_date", { ascending: true })
      .range(data.offset, data.offset + data.limit - 1);
    if (error) throw new Error(error.message);
    return { rows: rows ?? [], total: count ?? 0 };
  });

export const getRecurringJournal = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => IdInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const { data: header, error } = await context.supabase
      .from("recurring_journals").select("*")
      .eq("id", data.id).eq("company_id", data.companyId).maybeSingle();
    if (error) throw new Error(error.message);
    if (!header) throw new Error("Not found");
    const { data: lines, error: le } = await context.supabase
      .from("recurring_journal_lines").select("*")
      .eq("recurring_id", data.id).order("line_no");
    if (le) throw new Error(le.message);
    const { data: runs, error: re } = await context.supabase
      .from("recurring_journal_runs").select("*")
      .eq("recurring_id", data.id).order("run_date", { ascending: false }).limit(50);
    if (re) throw new Error(re.message);
    return { header, lines: lines ?? [], runs: runs ?? [] };
  });

function totals(lines: { debit: number; credit: number }[]) {
  return {
    debit: lines.reduce((s, l) => s + l.debit, 0),
    credit: lines.reduce((s, l) => s + l.credit, 0),
  };
}

export const createRecurringJournal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => HeaderInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const t = totals(data.lines);
    const { data: header, error } = await context.supabase.from("recurring_journals").insert({
      company_id: data.companyId,
      branch_id: data.branch_id ?? null,
      name: data.name,
      description: data.description ?? null,
      voucher_type: data.voucher_type,
      currency_code: data.currency_code,
      frequency: data.frequency,
      interval_count: data.interval_count,
      start_date: data.start_date,
      end_date: data.end_date ?? null,
      next_run_date: data.next_run_date ?? data.start_date,
      auto_post: data.auto_post,
      require_approval: data.require_approval,
      max_occurrences: data.max_occurrences ?? null,
      narration_template: data.narration_template ?? null,
      reference_prefix: data.reference_prefix ?? null,
      notify_user_ids: data.notify_user_ids,
      total_debit: t.debit,
      total_credit: t.credit,
      created_by: context.userId,
    }).select().single();
    if (error) throw new Error(error.message);

    const lineRows = data.lines.map((l, i) => ({
      recurring_id: header.id,
      company_id: data.companyId,
      line_no: i + 1,
      account_id: l.account_id,
      debit: l.debit,
      credit: l.credit,
      currency_code: l.currency_code,
      exchange_rate: l.exchange_rate,
      branch_id: l.branch_id ?? null,
      cost_center: l.cost_center ?? null,
      department: l.department ?? null,
      project: l.project ?? null,
      description: l.description ?? null,
    }));
    const { error: le } = await context.supabase.from("recurring_journal_lines").insert(lineRows);
    if (le) {
      await context.supabase.from("recurring_journals").delete().eq("id", header.id);
      throw new Error(le.message);
    }
    await writeAudit(context.supabase, {
      companyId: data.companyId, entity: "recurring_journal", entityId: header.id,
      action: "create", userId: context.userId, details: { name: data.name },
    });
    return header;
  });

export const updateRecurringJournal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpdateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { data: cur, error: ce } = await context.supabase
      .from("recurring_journals").select("status")
      .eq("id", data.id).eq("company_id", data.companyId).maybeSingle();
    if (ce) throw new Error(ce.message);
    if (!cur) throw new Error("Not found");
    if (cur.status === "cancelled" || cur.status === "completed") {
      throw new Error(`Cannot edit ${cur.status} schedule`);
    }
    const t = totals(data.lines);
    const { error } = await context.supabase.from("recurring_journals").update({
      branch_id: data.branch_id ?? null,
      name: data.name,
      description: data.description ?? null,
      voucher_type: data.voucher_type,
      currency_code: data.currency_code,
      frequency: data.frequency,
      interval_count: data.interval_count,
      start_date: data.start_date,
      end_date: data.end_date ?? null,
      next_run_date: data.next_run_date ?? data.start_date,
      auto_post: data.auto_post,
      require_approval: data.require_approval,
      max_occurrences: data.max_occurrences ?? null,
      narration_template: data.narration_template ?? null,
      reference_prefix: data.reference_prefix ?? null,
      notify_user_ids: data.notify_user_ids,
      total_debit: t.debit,
      total_credit: t.credit,
      updated_by: context.userId,
    }).eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);

    await context.supabase.from("recurring_journal_lines").delete().eq("recurring_id", data.id);
    const lineRows = data.lines.map((l, i) => ({
      recurring_id: data.id,
      company_id: data.companyId,
      line_no: i + 1,
      account_id: l.account_id,
      debit: l.debit,
      credit: l.credit,
      currency_code: l.currency_code,
      exchange_rate: l.exchange_rate,
      branch_id: l.branch_id ?? null,
      cost_center: l.cost_center ?? null,
      department: l.department ?? null,
      project: l.project ?? null,
      description: l.description ?? null,
    }));
    const { error: le } = await context.supabase.from("recurring_journal_lines").insert(lineRows);
    if (le) throw new Error(le.message);

    await writeAudit(context.supabase, {
      companyId: data.companyId, entity: "recurring_journal", entityId: data.id,
      action: "update", userId: context.userId,
    });
    return { ok: true };
  });

const StatusTx = z.object({
  id: z.string().uuid(),
  companyId: z.string().uuid(),
  status: z.enum(["draft", "active", "paused", "cancelled"]),
});

export const setRecurringStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => StatusTx.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { error } = await context.supabase.from("recurring_journals")
      .update({ status: data.status, updated_by: context.userId })
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    await writeAudit(context.supabase, {
      companyId: data.companyId, entity: "recurring_journal", entityId: data.id,
      action: `status:${data.status}`, userId: context.userId,
    });
    return { ok: true };
  });

export const deleteRecurringJournal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => IdInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { error } = await context.supabase.from("recurring_journals")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    await writeAudit(context.supabase, {
      companyId: data.companyId, entity: "recurring_journal", entityId: data.id,
      action: "delete", userId: context.userId,
    });
    return { ok: true };
  });

export const generateRecurringNow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => IdInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    // Bind the schedule to the company the caller was authorised for.
    const { data: owned, error: ownErr } = await context.supabase.from("recurring_journals")
      .select("id").eq("id", data.id).eq("company_id", data.companyId).maybeSingle();
    if (ownErr) throw new Error(ownErr.message);
    if (!owned) throw new Error("Recurring journal not found");
    const { data: je, error } = await context.supabase.rpc("generate_recurring_journal", {
      _recurring: data.id, _as_of: new Date().toISOString().slice(0, 10),
    });
    if (error) throw new Error(error.message);
    return { journal_id: je as string };
  });

export const generateDueRecurring = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { data: n, error } = await context.supabase.rpc("generate_due_recurring_journals", {
      _company: data.companyId, _as_of: new Date().toISOString().slice(0, 10),
    });
    if (error) throw new Error(error.message);
    return { generated: (n as number) ?? 0 };
  });
