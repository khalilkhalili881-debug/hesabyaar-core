import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, TREASURY_WRITE, TREASURY_POST } from "@/lib/accounting/_helpers";
import { sanitizeSearchTerm } from "@/lib/query-safe";

// ================ CHEQUE BOOKS ================
const BookInput = z.object({
  companyId: z.string().uuid(),
  id: z.string().uuid().optional(),
  direction: z.enum(["issued", "received"]),
  account_id: z.string().uuid().nullish(),
  book_no: z.string().trim().min(1).max(60),
  prefix: z.string().max(30).nullish(),
  start_no: z.number().int().min(1),
  end_no: z.number().int().min(1),
  next_no: z.number().int().min(1),
  is_active: z.boolean().default(true),
  notes: z.string().nullish(),
});

export const listChequeBooks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const sb = context.supabase as any;
    const { data: rows, error } = await sb.from("cheque_books")
      .select("*, treasury_accounts(name)")
      .eq("company_id", data.companyId).is("deleted_at", null).order("direction").order("book_no");
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const saveChequeBook = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => BookInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TREASURY_WRITE);
    const sb = context.supabase as any;
    const { companyId, id, ...patch } = data;
    if (id) {
      const { data: row, error } = await sb.from("cheque_books").update(patch)
        .eq("id", id).eq("company_id", companyId).select().single();
      if (error) throw new Error(error.message);
      return row;
    }
    const { data: row, error } = await sb.from("cheque_books")
      .insert({ ...patch, company_id: companyId, created_by: context.userId }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

// ================ CHEQUES ================
const ChequeInput = z.object({
  companyId: z.string().uuid(),
  id: z.string().uuid().optional(),
  direction: z.enum(["issued", "received"]),
  cheque_no: z.string().trim().min(1).max(60),
  book_id: z.string().uuid().nullish(),
  account_id: z.string().uuid().nullish(),
  partner_id: z.string().uuid().nullish(),
  bank_name: z.string().nullish(),
  amount: z.number().positive(),
  currency_code: z.string().length(3),
  issue_date: z.string(),
  due_date: z.string().nullish(),
  notes: z.string().nullish(),
});

export const listCheques = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    direction: z.enum(["issued", "received"]).optional(),
    status: z.string().optional(),
    partnerId: z.string().uuid().nullish(),
    search: z.string().optional().default(""),
    page: z.number().int().min(1).default(1),
    pageSize: z.number().int().min(1).max(200).default(100),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const sb = context.supabase as any;
    let q = sb.from("cheques")
      .select("*, business_partners(id, display_name), treasury_accounts(name)", { count: "exact" })
      .eq("company_id", data.companyId).is("deleted_at", null);
    if (data.direction) q = q.eq("direction", data.direction);
    if (data.status) q = q.eq("status", data.status);
    if (data.partnerId) q = q.eq("partner_id", data.partnerId);
    if (data.search) { const s = sanitizeSearchTerm(data.search); if (s) q = q.or(`cheque_no.ilike.%${s}%,bank_name.ilike.%${s}%`); }
    const from = (data.page - 1) * data.pageSize;
    q = q.order("due_date", { ascending: true, nullsFirst: false }).range(from, from + data.pageSize - 1);
    const { data: rows, error, count } = await q;
    if (error) throw new Error(error.message);
    return { rows: rows ?? [], total: count ?? 0 };
  });

export const getCheque = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const sb = context.supabase as any;
    const { data: row, error } = await sb.from("cheques")
      .select("*, business_partners(id, display_name), treasury_accounts(id, name, currency_code)")
      .eq("id", data.id).eq("company_id", data.companyId).single();
    if (error) throw new Error(error.message);
    return row;
  });

export const saveCheque = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ChequeInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TREASURY_WRITE);
    const sb = context.supabase as any;
    const { companyId, id, ...patch } = data;
    if (id) {
      const { data: cur } = await sb.from("cheques").select("status").eq("id", id).eq("company_id", companyId).single();
      if (cur?.status !== "pending") throw new Error("Only pending cheques can be edited");
      const { data: row, error } = await sb.from("cheques").update(patch)
        .eq("id", id).eq("company_id", companyId).select().single();
      if (error) throw new Error(error.message);
      return row;
    }
    const { data: row, error } = await sb.from("cheques")
      .insert({ ...patch, company_id: companyId, status: "pending", created_by: context.userId })
      .select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const changeChequeStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    id: z.string().uuid(),
    to: z.enum(["deposited", "cleared", "bounced", "cancelled", "returned"]),
    reason: z.string().optional(),
    clearDate: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const roles = data.to === "cleared" || data.to === "bounced" ? TREASURY_POST : TREASURY_WRITE;
    await assertCompanyRole(context.supabase, context.userId, data.companyId, roles);
    const sb = context.supabase as any;
    const { data: cq } = await sb.from("cheques").select("*").eq("id", data.id).eq("company_id", data.companyId).single();
    if (!cq) throw new Error("Cheque not found");
    if (cq.status === data.to) return { ok: true };

    const patch: Record<string, unknown> = { status: data.to };
    if (data.to === "cleared") { patch.cleared_at = new Date().toISOString(); }
    if (data.to === "bounced") { patch.bounced_at = new Date().toISOString(); patch.bounce_reason = data.reason ?? null; }
    const { error } = await sb.from("cheques").update(patch).eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);

    await sb.from("audit_trail").insert({
      company_id: data.companyId, entity: "cheque", entity_id: data.id,
      action: `cheque_${data.to}`, user_id: context.userId,
      details: { from: cq.status, to: data.to, reason: data.reason ?? null },
    });
    return { ok: true };
  });
