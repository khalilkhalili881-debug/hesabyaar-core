import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, WRITE_ROLES, SETTINGS_ROLES } from "./_helpers";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");
const code3 = z.string().trim().length(3).toUpperCase();

const ListInput = z.object({ companyId: z.string().uuid() });
const CreateInput = z.object({
  companyId: z.string().uuid(),
  code: code3,
  name: z.string().trim().min(1).max(80),
  symbol: z.string().trim().min(1).max(8),
  precision: z.number().int().min(0).max(6).optional().default(2),
  exchange_rate: z.number().positive().optional().default(1),
  is_base: z.boolean().optional().default(false),
  is_active: z.boolean().optional().default(true),
});
const UpdateInput = z.object({
  id: z.string().uuid(),
  companyId: z.string().uuid(),
  name: z.string().trim().min(1).max(80).optional(),
  symbol: z.string().trim().min(1).max(8).optional(),
  precision: z.number().int().min(0).max(6).optional(),
  exchange_rate: z.number().positive().optional(),
  is_active: z.boolean().optional(),
});
const IdInput = z.object({ id: z.string().uuid(), companyId: z.string().uuid() });

const RateInput = z.object({
  companyId: z.string().uuid(),
  currency_id: z.string().uuid(),
  rate: z.number().positive(),
  effective_date: isoDate,
});

export const listCurrencies = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ListInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const { data: rows, error } = await context.supabase
      .from("currencies").select("*").eq("company_id", data.companyId)
      .is("deleted_at", null).order("is_base", { ascending: false }).order("code");
    if (error) throw new Error(error.message);
    return rows;
  });

export const createCurrency = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CreateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { companyId, ...rest } = data;
    const { data: row, error } = await context.supabase
      .from("currencies")
      .insert({ ...rest, company_id: companyId, created_by: context.userId })
      .select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateCurrency = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpdateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { id, companyId, ...patch } = data;
    const { data: row, error } = await context.supabase
      .from("currencies").update({ ...patch, updated_by: context.userId })
      .eq("id", id).eq("company_id", companyId).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const archiveCurrency = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => IdInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, SETTINGS_ROLES);
    const { data: cur, error: ce } = await context.supabase
      .from("currencies").select("is_base").eq("id", data.id).eq("company_id", data.companyId).maybeSingle();
    if (ce) throw new Error(ce.message);
    if (!cur) throw new Error("Not found");
    if (cur.is_base) throw new Error("Cannot archive the base currency");
    const { error } = await context.supabase
      .from("currencies")
      .update({ deleted_at: new Date().toISOString(), updated_by: context.userId })
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const addExchangeRate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => RateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { data: cur, error: ce } = await context.supabase
      .from("currencies").select("id, company_id")
      .eq("id", data.currency_id).maybeSingle();
    if (ce) throw new Error(ce.message);
    if (!cur || cur.company_id !== data.companyId) throw new Error("Invalid currency");
    const { data: row, error } = await context.supabase
      .from("exchange_rates")
      .insert({
        company_id: data.companyId,
        currency_id: data.currency_id,
        rate: data.rate,
        effective_date: data.effective_date,
        created_by: context.userId,
      })
      .select().single();
    if (error) throw new Error(error.message);
    await context.supabase
      .from("currencies")
      .update({ exchange_rate: data.rate, updated_by: context.userId })
      .eq("id", data.currency_id).eq("company_id", data.companyId);
    return row;
  });
