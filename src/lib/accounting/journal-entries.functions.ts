import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, WRITE_ROLES } from "./_helpers";
import { sanitizeSearchTerm } from "@/lib/query-safe";
import { writeAudit } from "./audit";
import { VOUCHER_TYPES } from "./voucher-series.functions";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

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

const CreateInput = z.object({
  companyId: z.string().uuid(),
  branch_id: z.string().uuid().nullable().optional(),
  voucher_type: z.enum(VOUCHER_TYPES).default("general_journal"),
  posting_date: isoDate,
  reference_number: z.string().max(80).nullable().optional(),
  reference_module: z.string().max(80).nullable().optional(),
  reference_id: z.string().uuid().nullable().optional(),
  narration: z.string().max(2000).nullable().optional(),
  currency_code: z.string().length(3).toUpperCase(),
  lines: z.array(LineInput).min(2),
}).refine((v) => {
  const d = v.lines.reduce((s, l) => s + l.debit, 0);
  const c = v.lines.reduce((s, l) => s + l.credit, 0);
  return Math.abs(d - c) < 1e-6;
}, { message: "Journal not balanced: total debit must equal total credit" });

const UpdateInput = z.object({
  id: z.string().uuid(),
  companyId: z.string().uuid(),
  branch_id: z.string().uuid().nullable().optional(),
  voucher_type: z.enum(VOUCHER_TYPES).optional(),
  posting_date: isoDate.optional(),
  reference_number: z.string().max(80).nullable().optional(),
  reference_module: z.string().max(80).nullable().optional(),
  reference_id: z.string().uuid().nullable().optional(),
  narration: z.string().max(2000).nullable().optional(),
  currency_code: z.string().length(3).toUpperCase().optional(),
  lines: z.array(LineInput).min(2).optional(),
});

const IdInput = z.object({ id: z.string().uuid(), companyId: z.string().uuid() });

const ListInput = z.object({
  companyId: z.string().uuid(),
  status: z.string().optional(),
  voucher_type: z.enum(VOUCHER_TYPES).optional(),
  from: isoDate.optional(),
  to: isoDate.optional(),
  search: z.string().max(120).optional(),
  limit: z.number().int().min(1).max(500).default(100),
  offset: z.number().int().min(0).default(0),
});

const ReverseInput = z.object({
  id: z.string().uuid(),
  companyId: z.string().uuid(),
  posting_date: isoDate,
  narration: z.string().max(500).optional(),
});

const TxInput = z.object({
  companyId: z.string().uuid(),
  rule_code: z.string().min(1).max(40),
  amount: z.number().positive(),
  posting_date: isoDate,
  narration: z.string().max(2000).optional(),
  reference_number: z.string().max(80).optional(),
  reference_module: z.string().max(80).optional(),
  reference_id: z.string().uuid().optional(),
  branch_id: z.string().uuid().nullable().optional(),
  currency_code: z.string().length(3).toUpperCase().optional(),
  exchange_rate: z.number().positive().default(1),
  auto_post: z.boolean().default(true),
});

type AnySupa = { from: (t: string) => any };
async function resolvePeriod(
  supabase: AnySupa,
  companyId: string,
  date: string,
): Promise<{ fiscal_year_id: string | null; period_id: string | null }> {
  const { data } = await supabase
    .from("accounting_periods")
    .select("id, fiscal_year_id")
    .eq("company_id", companyId)
    .lte("start_date", date)
    .gte("end_date", date)
    .maybeSingle();
  return {
    period_id: (data?.id as string | undefined) ?? null,
    fiscal_year_id: (data?.fiscal_year_id as string | undefined) ?? null,
  };
}

export const listJournals = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ListInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    let q = context.supabase
      .from("journal_entries").select("*", { count: "exact" })
      .eq("company_id", data.companyId).is("deleted_at", null);
    if (data.status) q = q.eq("status", data.status as never);
    if (data.voucher_type) q = q.eq("voucher_type", data.voucher_type);
    if (data.from) q = q.gte("posting_date", data.from);
    if (data.to) q = q.lte("posting_date", data.to);
    if (data.search) { const s = sanitizeSearchTerm(data.search); if (s) q = q.or(`voucher_number.ilike.%${s}%,narration.ilike.%${s}%,reference_number.ilike.%${s}%`); }
    const { data: rows, count, error } = await q
      .order("posting_date", { ascending: false })
      .range(data.offset, data.offset + data.limit - 1);
    if (error) throw new Error(error.message);
    return { rows: rows ?? [], total: count ?? 0 };
  });

export const getJournal = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => IdInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const { data: header, error } = await context.supabase
      .from("journal_entries").select("*").eq("id", data.id).eq("company_id", data.companyId).maybeSingle();
    if (error) throw new Error(error.message);
    if (!header) throw new Error("Not found");
    const { data: lines, error: le } = await context.supabase
      .from("journal_entry_lines").select("*")
      .eq("journal_id", data.id).order("line_no");
    if (le) throw new Error(le.message);
    return { header, lines: lines ?? [] };
  });

export const createJournal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CreateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);

    const { data: voucher, error: ve } = await context.supabase
      .rpc("next_voucher_number", { _company: data.companyId, _type: data.voucher_type });
    if (ve) throw new Error(ve.message);

    const { period_id, fiscal_year_id } = await resolvePeriod(context.supabase, data.companyId, data.posting_date);

    const totalDebit = data.lines.reduce((s, l) => s + l.debit, 0);
    const totalCredit = data.lines.reduce((s, l) => s + l.credit, 0);

    const { data: header, error: he } = await context.supabase
      .from("journal_entries")
      .insert({
        company_id: data.companyId,
        branch_id: data.branch_id ?? null,
        fiscal_year_id,
        period_id,
        voucher_type: data.voucher_type,
        voucher_number: voucher as string,
        posting_date: data.posting_date,
        reference_number: data.reference_number ?? null,
        reference_module: data.reference_module ?? null,
        reference_id: data.reference_id ?? null,
        narration: data.narration ?? null,
        status: "draft",
        currency_code: data.currency_code,
        total_debit: totalDebit,
        total_credit: totalCredit,
        created_by: context.userId,
      })
      .select().single();
    if (he) throw new Error(he.message);

    const lineRows = data.lines.map((l, i) => ({
      journal_id: header.id,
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
    const { error: lerr } = await context.supabase.from("journal_entry_lines").insert(lineRows);
    if (lerr) {
      await context.supabase.from("journal_entries").delete().eq("id", header.id);
      throw new Error(lerr.message);
    }

    await writeAudit(context.supabase, {
      companyId: data.companyId, entity: "journal_entry", entityId: header.id,
      action: "create", userId: context.userId,
      details: { voucher_number: header.voucher_number },
    });
    return header;
  });

export const updateJournal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpdateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { data: current, error: ce } = await context.supabase
      .from("journal_entries").select("status").eq("id", data.id).eq("company_id", data.companyId).maybeSingle();
    if (ce) throw new Error(ce.message);
    if (!current) throw new Error("Not found");
    if (!["draft", "pending", "rejected"].includes(current.status)) {
      throw new Error(`Cannot edit a ${current.status} entry`);
    }

    const patch: Record<string, unknown> = {
      updated_by: context.userId,
    };
    for (const k of ["branch_id","voucher_type","posting_date","reference_number","reference_module","reference_id","narration","currency_code"] as const) {
      if (data[k] !== undefined) patch[k] = data[k];
    }
    if (data.posting_date) {
      const p = await resolvePeriod(context.supabase, data.companyId, data.posting_date);
      patch.period_id = p.period_id;
      patch.fiscal_year_id = p.fiscal_year_id;
    }

    if (data.lines) {
      const totalDebit = data.lines.reduce((s, l) => s + l.debit, 0);
      const totalCredit = data.lines.reduce((s, l) => s + l.credit, 0);
      if (Math.abs(totalDebit - totalCredit) > 1e-6) throw new Error("Journal not balanced");
      patch.total_debit = totalDebit;
      patch.total_credit = totalCredit;
      const { error: de } = await context.supabase.from("journal_entry_lines").delete().eq("journal_id", data.id);
      if (de) throw new Error(de.message);
      const lineRows = data.lines.map((l, i) => ({
        journal_id: data.id,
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
      const { error: ie } = await context.supabase.from("journal_entry_lines").insert(lineRows);
      if (ie) throw new Error(ie.message);
    }

    const { data: row, error } = await context.supabase
      .from("journal_entries").update(patch as never)
      .eq("id", data.id).eq("company_id", data.companyId).select().single();
    if (error) throw new Error(error.message);

    await writeAudit(context.supabase, {
      companyId: data.companyId, entity: "journal_entry", entityId: data.id,
      action: "update", userId: context.userId,
    });
    return row;
  });

async function transitionStatus(
  context: { supabase: Awaited<ReturnType<typeof getJournal>> extends never ? never : never; userId: string },
  _: unknown,
) { void context; void _; }
void transitionStatus;

const StatusTransition = z.object({ id: z.string().uuid(), companyId: z.string().uuid() });

export const submitJournal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => StatusTransition.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { data: row, error } = await context.supabase
      .from("journal_entries").update({ status: "pending" })
      .eq("id", data.id).eq("company_id", data.companyId)
      .in("status", ["draft", "rejected"]).select().single();
    if (error) throw new Error(error.message);
    await writeAudit(context.supabase, {
      companyId: data.companyId, entity: "journal_entry", entityId: data.id,
      action: "submit", userId: context.userId,
    });
    return row;
  });

export const approveJournal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => StatusTransition.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, ["owner", "admin", "accountant"]);
    const { data: row, error } = await context.supabase
      .from("journal_entries").update({
        status: "approved", approved_by: context.userId, approved_at: new Date().toISOString(),
      })
      .eq("id", data.id).eq("company_id", data.companyId)
      .in("status", ["pending", "draft"]).select().single();
    if (error) throw new Error(error.message);
    await writeAudit(context.supabase, {
      companyId: data.companyId, entity: "journal_entry", entityId: data.id,
      action: "approve", userId: context.userId,
    });
    return row;
  });

export const rejectJournal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => StatusTransition.extend({ reason: z.string().max(500).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, ["owner", "admin", "accountant"]);
    const { data: row, error } = await context.supabase
      .from("journal_entries").update({ status: "rejected" })
      .eq("id", data.id).eq("company_id", data.companyId)
      .in("status", ["pending", "draft"]).select().single();
    if (error) throw new Error(error.message);
    await writeAudit(context.supabase, {
      companyId: data.companyId, entity: "journal_entry", entityId: data.id,
      action: "reject", userId: context.userId, details: { reason: data.reason ?? null },
    });
    return row;
  });

export const cancelJournal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => StatusTransition.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, ["owner", "admin", "accountant"]);
    const { data: row, error } = await context.supabase
      .from("journal_entries").update({
        status: "cancelled", cancelled_by: context.userId, cancelled_at: new Date().toISOString(),
      })
      .eq("id", data.id).eq("company_id", data.companyId)
      .in("status", ["draft", "pending", "approved", "rejected"]).select().single();
    if (error) throw new Error(error.message);
    await writeAudit(context.supabase, {
      companyId: data.companyId, entity: "journal_entry", entityId: data.id,
      action: "cancel", userId: context.userId,
    });
    return row;
  });

export const deleteJournal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => StatusTransition.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, ["owner", "admin", "accountant"]);
    const { data: current, error: ce } = await context.supabase
      .from("journal_entries").select("status")
      .eq("id", data.id).eq("company_id", data.companyId).maybeSingle();
    if (ce) throw new Error(ce.message);
    if (!current) throw new Error("Not found");
    if (!["draft", "rejected", "cancelled"].includes(current.status)) {
      throw new Error(`Cannot delete a ${current.status} entry. Reverse it instead.`);
    }
    const { error } = await context.supabase
      .from("journal_entries")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    await writeAudit(context.supabase, {
      companyId: data.companyId, entity: "journal_entry", entityId: data.id,
      action: "delete", userId: context.userId,
    });
    return { ok: true };
  });


export const postJournal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => StatusTransition.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, ["owner", "admin", "accountant"]);
    const { data: row, error } = await context.supabase.rpc("post_journal", { _je_id: data.id });
    if (error) throw new Error(error.message);
    return row;
  });

export const reverseJournal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ReverseInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, ["owner", "admin", "accountant"]);
    const { data: row, error } = await context.supabase.rpc("reverse_journal", {
      _je_id: data.id,
      _posting_date: data.posting_date,
      _narration: data.narration ?? "",
    });
    if (error) throw new Error(error.message);
    return row;
  });

/**
 * Posting Engine entry point used by future modules (Sales, Purchases, etc.).
 * Looks up a configurable posting rule and creates a balanced 2-line journal.
 */
export const createTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => TxInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);

    const { data: rule, error: re } = await context.supabase
      .from("posting_rules").select("*")
      .eq("company_id", data.companyId).eq("code", data.rule_code).is("deleted_at", null).maybeSingle();
    if (re) throw new Error(re.message);
    if (!rule || !rule.is_active) throw new Error(`Posting rule ${data.rule_code} is not available`);
    if (!rule.debit_account_id || !rule.credit_account_id) {
      throw new Error(`Posting rule ${data.rule_code} is missing accounts`);
    }

    const currency = data.currency_code
      ?? (await context.supabase.from("accounting_settings")
            .select("default_currency_code").eq("company_id", data.companyId).maybeSingle()
         ).data?.default_currency_code
      ?? "USD";

    const { data: voucher, error: ve } = await context.supabase
      .rpc("next_voucher_number", { _company: data.companyId, _type: rule.voucher_type });
    if (ve) throw new Error(ve.message);

    const { period_id, fiscal_year_id } = await resolvePeriod(context.supabase, data.companyId, data.posting_date);

    const { data: header, error: he } = await context.supabase
      .from("journal_entries").insert({
        company_id: data.companyId,
        branch_id: data.branch_id ?? null,
        fiscal_year_id, period_id,
        voucher_type: rule.voucher_type,
        voucher_number: voucher as string,
        posting_date: data.posting_date,
        reference_number: data.reference_number ?? null,
        reference_module: data.reference_module ?? null,
        reference_id: data.reference_id ?? null,
        narration: data.narration ?? rule.name,
        status: "draft",
        currency_code: currency,
        total_debit: data.amount, total_credit: data.amount,
        created_by: context.userId,
      }).select().single();
    if (he) throw new Error(he.message);

    const lineRows = [
      {
        journal_id: header.id, company_id: data.companyId, line_no: 1,
        account_id: rule.debit_account_id, debit: data.amount, credit: 0,
        currency_code: currency, exchange_rate: data.exchange_rate,
        branch_id: data.branch_id ?? null,
        description: rule.name,
      },
      {
        journal_id: header.id, company_id: data.companyId, line_no: 2,
        account_id: rule.credit_account_id, debit: 0, credit: data.amount,
        currency_code: currency, exchange_rate: data.exchange_rate,
        branch_id: data.branch_id ?? null,
        description: rule.name,
      },
    ];
    const { error: lerr } = await context.supabase.from("journal_entry_lines").insert(lineRows);
    if (lerr) {
      await context.supabase.from("journal_entries").delete().eq("id", header.id);
      throw new Error(lerr.message);
    }

    await writeAudit(context.supabase, {
      companyId: data.companyId, entity: "journal_entry", entityId: header.id,
      action: "create_via_rule", userId: context.userId,
      details: { rule_code: data.rule_code, amount: data.amount },
    });

    if (data.auto_post) {
      const { data: posted, error: pe } = await context.supabase.rpc("post_journal", { _je_id: header.id });
      if (pe) throw new Error(pe.message);
      return posted;
    }
    return header;
  });
