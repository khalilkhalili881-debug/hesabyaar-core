import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, WRITE_ROLES } from "./_helpers";

const STATUS = ["open", "closed", "locked"] as const;
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

const ListInput = z.object({
  companyId: z.string().uuid(),
  fiscalYearId: z.string().uuid().optional(),
});

const CreateInput = z.object({
  companyId: z.string().uuid(),
  fiscal_year_id: z.string().uuid(),
  name: z.string().trim().min(1).max(80),
  start_date: isoDate,
  end_date: isoDate,
  status: z.enum(STATUS).optional().default("open"),
}).refine((v) => v.start_date <= v.end_date, { message: "start_date must be on or before end_date" });

const UpdateInput = z.object({
  id: z.string().uuid(),
  companyId: z.string().uuid(),
  name: z.string().trim().min(1).max(80).optional(),
  start_date: isoDate.optional(),
  end_date: isoDate.optional(),
  status: z.enum(STATUS).optional(),
});

const IdInput = z.object({ id: z.string().uuid(), companyId: z.string().uuid() });

export const listAccountingPeriods = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ListInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    let q = context.supabase.from("accounting_periods").select("*").eq("company_id", data.companyId);
    if (data.fiscalYearId) q = q.eq("fiscal_year_id", data.fiscalYearId);
    const { data: rows, error } = await q.order("start_date");
    if (error) throw new Error(error.message);
    return rows;
  });

export const createAccountingPeriod = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CreateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { companyId, ...rest } = data;
    const { data: fy, error: fye } = await context.supabase
      .from("fiscal_years").select("id, company_id").eq("id", rest.fiscal_year_id).maybeSingle();
    if (fye) throw new Error(fye.message);
    if (!fy || fy.company_id !== companyId) throw new Error("Invalid fiscal year");
    const { data: row, error } = await context.supabase
      .from("accounting_periods")
      .insert({ ...rest, company_id: companyId, created_by: context.userId })
      .select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateAccountingPeriod = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpdateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { id, companyId, ...patch } = data;
    if (patch.start_date && patch.end_date && patch.start_date > patch.end_date) {
      throw new Error("start_date must be on or before end_date");
    }
    const { data: row, error } = await context.supabase
      .from("accounting_periods").update({ ...patch, updated_by: context.userId })
      .eq("id", id).eq("company_id", companyId).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteAccountingPeriod = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => IdInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { error } = await context.supabase
      .from("accounting_periods").delete()
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
