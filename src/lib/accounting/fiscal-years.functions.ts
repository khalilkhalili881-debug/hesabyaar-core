import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, WRITE_ROLES, SETTINGS_ROLES } from "./_helpers";

const STATUS = ["open", "closed", "locked", "future"] as const;
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

const ListInput = z.object({ companyId: z.string().uuid() });
const CreateInput = z.object({
  companyId: z.string().uuid(),
  name: z.string().trim().min(1).max(80),
  start_date: isoDate,
  end_date: isoDate,
  status: z.enum(STATUS).optional().default("open"),
}).refine((v) => v.start_date < v.end_date, { message: "start_date must be before end_date" });

const UpdateInput = z.object({
  id: z.string().uuid(),
  companyId: z.string().uuid(),
  name: z.string().trim().min(1).max(80).optional(),
  start_date: isoDate.optional(),
  end_date: isoDate.optional(),
  status: z.enum(STATUS).optional(),
});

const IdInput = z.object({ id: z.string().uuid(), companyId: z.string().uuid() });

export const listFiscalYears = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ListInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const { data: rows, error } = await context.supabase
      .from("fiscal_years").select("*").eq("company_id", data.companyId)
      .is("deleted_at", null).order("start_date", { ascending: false });
    if (error) throw new Error(error.message);
    return rows;
  });

export const createFiscalYear = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CreateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { companyId, ...rest } = data;
    const { data: row, error } = await context.supabase
      .from("fiscal_years")
      .insert({ ...rest, company_id: companyId, created_by: context.userId })
      .select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateFiscalYear = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpdateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { id, companyId, ...patch } = data;
    if (patch.start_date && patch.end_date && patch.start_date >= patch.end_date) {
      throw new Error("start_date must be before end_date");
    }
    const { data: row, error } = await context.supabase
      .from("fiscal_years").update({ ...patch, updated_by: context.userId })
      .eq("id", id).eq("company_id", companyId).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const archiveFiscalYear = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => IdInput.parse(d))
  .handler(async ({ data, context }) => {
    // Archiving a fiscal year is settings-level; restrict to owner/admin.
    await assertCompanyRole(context.supabase, context.userId, data.companyId, SETTINGS_ROLES);
    const { error } = await context.supabase
      .from("fiscal_years")
      .update({ deleted_at: new Date().toISOString(), updated_by: context.userId })
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
