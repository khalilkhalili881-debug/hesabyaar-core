import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, type AppRole } from "@/lib/accounting/_helpers";
import { sanitizeSearchTerm } from "@/lib/query-safe";

const READ: AppRole[] = ["owner", "admin", "accountant", "manager", "viewer", "warehouse_manager", "inventory_clerk", "auditor"];
const WRITE: AppRole[] = ["owner", "admin", "accountant", "manager"];

const PROTECTED = new Set(["id", "company_id", "created_at", "updated_at", "deleted_at", "created_by", "updated_by", "partner_code"]);

function clean(values: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(values)) {
    if (PROTECTED.has(k)) continue;
    if (v === "") { out[k] = null; continue; }
    out[k] = v;
  }
  return out;
}

/* ================= PARTNERS ================= */

const PartnerFilter = z.object({
  companyId: z.string().uuid(),
  search: z.string().optional(),
  partnerType: z.string().optional(),
  status: z.string().optional(),
  categoryId: z.string().uuid().optional().nullable(),
  groupId: z.string().uuid().optional().nullable(),
  countryId: z.string().uuid().optional().nullable(),
  hasOutstanding: z.boolean().optional(),
  tag: z.string().optional(),
  includeDeleted: z.boolean().optional().default(false),
  limit: z.number().int().min(1).max(500).optional().default(200),
  offset: z.number().int().min(0).optional().default(0),
});

export const listPartners = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => PartnerFilter.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ);
    let q = context.supabase
      .from("business_partners")
      .select("*, partner_categories(name), partner_groups(name), countries(name), cities(name)", { count: "exact" })
      .eq("company_id", data.companyId);
    if (!data.includeDeleted) q = q.is("deleted_at", null);
    if (data.status) q = q.eq("status", data.status as never);
    if (data.partnerType) q = q.eq("partner_type", data.partnerType as never);
    if (data.categoryId) q = q.eq("category_id", data.categoryId);
    if (data.groupId) q = q.eq("group_id", data.groupId);
    if (data.countryId) q = q.eq("country_id", data.countryId);
    if (data.tag) q = q.contains("tags", [data.tag]);
    if (data.search) {
      const s = sanitizeSearchTerm(data.search);
      if (s) q = q.or(`display_name.ilike.%${s}%,company_name.ilike.%${s}%,partner_code.ilike.%${s}%,phone.ilike.%${s}%,email.ilike.%${s}%,tax_number.ilike.%${s}%,national_id.ilike.%${s}%`);
    }
    q = q.order("created_at", { ascending: false }).range(data.offset, data.offset + data.limit - 1);
    const { data: rows, error, count } = await q;
    if (error) throw new Error(error.message);
    return { rows: rows ?? [], count: count ?? 0 };
  });

export const getPartner = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ);
    const { data: row, error } = await context.supabase
      .from("business_partners")
      .select("*, partner_categories(id,name), partner_groups(id,name), countries(id,name), states(id,name), cities(id,name), price_lists(id,name), payment_terms(id,name)")
      .eq("id", data.id).eq("company_id", data.companyId).maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) throw new Error("Not found");
    return row;
  });

const PartnerValues = z.record(z.string(), z.unknown());

export const createPartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), values: PartnerValues }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE);
    const v = clean(data.values);
    if (!v.display_name || String(v.display_name).trim() === "") throw new Error("Display name is required");
    if (!v.partner_type) throw new Error("Partner type is required");
    const payload = { ...v, company_id: data.companyId, created_by: context.userId, updated_by: context.userId };
    const { data: row, error } = await context.supabase
      .from("business_partners").insert(payload as never).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updatePartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), id: z.string().uuid(), values: PartnerValues,
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE);
    const payload = { ...clean(data.values), updated_by: context.userId };
    const { data: row, error } = await context.supabase
      .from("business_partners").update(payload as never)
      .eq("id", data.id).eq("company_id", data.companyId).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const archivePartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE);
    const { error } = await context.supabase.from("business_partners")
      .update({ deleted_at: new Date().toISOString(), status: "inactive" } as never)
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const restorePartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE);
    const { error } = await context.supabase.from("business_partners")
      .update({ deleted_at: null, status: "active" } as never)
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const mergePartners = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), keepId: z.string().uuid(), mergeId: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE);
    if (data.keepId === data.mergeId) throw new Error("Cannot merge a partner into itself");
    const supa = context.supabase;
    const tables = ["partner_contacts","partner_addresses","partner_bank_accounts","partner_documents","partner_notes","partner_activities","partner_loyalty_transactions"] as const;
    for (const t of tables) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supa.from(t) as any).update({ partner_id: data.keepId })
        .eq("partner_id", data.mergeId).eq("company_id", data.companyId);
      if (error) throw new Error(`${t}: ${error.message}`);
    }
    await supa.from("business_partners")
      .update({ deleted_at: new Date().toISOString(), status: "inactive", notes: `Merged into ${data.keepId}` } as never)
      .eq("id", data.mergeId).eq("company_id", data.companyId);
    return { ok: true };
  });

export const bulkArchivePartners = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), ids: z.array(z.string().uuid()).min(1).max(500),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE);
    const { error } = await context.supabase.from("business_partners")
      .update({ deleted_at: new Date().toISOString(), status: "inactive" } as never)
      .in("id", data.ids).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true, count: data.ids.length };
  });

export const importPartners = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), rows: z.array(z.record(z.string(), z.unknown())).min(1).max(2000),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE);
    const errors: { row: number; error: string }[] = [];
    const ok: unknown[] = [];
    for (let i = 0; i < data.rows.length; i++) {
      const r = clean(data.rows[i]);
      if (!r.display_name) { errors.push({ row: i + 1, error: "Missing display_name" }); continue; }
      if (!r.partner_type) r.partner_type = "customer";
      if (!r.status) r.status = "active";
      const payload = { ...r, company_id: data.companyId, created_by: context.userId, updated_by: context.userId };
      const { data: row, error } = await context.supabase
        .from("business_partners").insert(payload as never).select("id, display_name, partner_code").single();
      if (error) errors.push({ row: i + 1, error: error.message });
      else ok.push(row);
    }
    return { imported: ok.length, failed: errors.length, errors };
  });

/* ================= SUB-RESOURCES ================= */

const SubTables = z.enum([
  "partner_contacts","partner_addresses","partner_bank_accounts",
  "partner_documents","partner_notes","partner_activities","partner_loyalty_transactions",
]);

export const listSub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), table: SubTables, partnerId: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const q: any = (context.supabase.from(data.table) as any).select("*")
      .eq("company_id", data.companyId).eq("partner_id", data.partnerId);
    const { data: rows, error } = await q.order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return JSON.parse(JSON.stringify(rows ?? [])) as any[];
  });

export const createSub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), table: SubTables,
    partnerId: z.string().uuid(), values: z.record(z.string(), z.unknown()),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE);
    const payload = {
      ...clean(data.values), company_id: data.companyId, partner_id: data.partnerId,
      created_by: context.userId,
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: row, error } = await (context.supabase.from(data.table) as any)
      .insert(payload).select().single();
    if (error) throw new Error((error as { message: string }).message);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return JSON.parse(JSON.stringify(row)) as any;
  });

export const updateSub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), table: SubTables,
    id: z.string().uuid(), values: z.record(z.string(), z.unknown()),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: row, error } = await (context.supabase.from(data.table) as any)
      .update(clean(data.values))
      .eq("id", data.id).eq("company_id", data.companyId).select().single();
    if (error) throw new Error((error as { message: string }).message);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return JSON.parse(JSON.stringify(row)) as any;
  });

export const deleteSub = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), table: SubTables, id: z.string().uuid(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (context.supabase.from(data.table) as any)
      .delete().eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error((error as { message: string }).message);
    return { ok: true };
  });

/* ================= LOYALTY ADJUST ================= */

export const adjustLoyalty = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), partnerId: z.string().uuid(),
    txnType: z.enum(["earn","redeem","adjust","expire"]),
    points: z.number(), notes: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE);
    const { data: p, error: e1 } = await context.supabase.from("business_partners")
      .select("loyalty_points").eq("id", data.partnerId).eq("company_id", data.companyId).single();
    if (e1 || !p) throw new Error(e1?.message ?? "Not found");
    const current = Number((p as { loyalty_points: number }).loyalty_points ?? 0);
    const delta = data.txnType === "redeem" || data.txnType === "expire" ? -Math.abs(data.points) : data.points;
    const newBal = current + delta;
    await context.supabase.from("partner_loyalty_transactions").insert({
      company_id: data.companyId, partner_id: data.partnerId, txn_type: data.txnType,
      points: delta, balance_after: newBal, notes: data.notes ?? null, created_by: context.userId,
    } as never);
    await context.supabase.from("business_partners")
      .update({ loyalty_points: newBal, loyalty_enabled: true } as never)
      .eq("id", data.partnerId).eq("company_id", data.companyId);
    return { balance: newBal };
  });

/* ================= DASHBOARD ================= */

export const partnersDashboard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ companyId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ);
    const { data: rows } = await context.supabase.from("business_partners")
      .select("partner_type, status, credit_limit, loyalty_points")
      .eq("company_id", data.companyId).is("deleted_at", null);
    const list = (rows ?? []) as { partner_type: string; status: string; credit_limit: number | null; loyalty_points: number | null }[];
    const byType: Record<string, number> = {};
    let totalCredit = 0, totalPoints = 0, active = 0, blocked = 0, vip = 0;
    for (const r of list) {
      byType[r.partner_type] = (byType[r.partner_type] ?? 0) + 1;
      totalCredit += Number(r.credit_limit ?? 0);
      totalPoints += Number(r.loyalty_points ?? 0);
      if (r.status === "active") active++;
      if (r.status === "blocked") blocked++;
      if (r.status === "vip") vip++;
    }
    return { total: list.length, active, blocked, vip, byType, totalCredit, totalPoints };
  });
