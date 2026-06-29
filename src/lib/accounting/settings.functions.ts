import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, SETTINGS_ROLES } from "./_helpers";

const IdInput = z.object({ companyId: z.string().uuid() });

const UpdateInput = z.object({
  companyId: z.string().uuid(),
  default_currency_code: z.string().trim().length(3).toUpperCase().optional(),
  fiscal_year_start_month: z.number().int().min(1).max(12).optional(),
  inventory_method: z.enum(["fifo", "weighted_average"]).optional(),
  default_tax_rate: z.number().min(0).max(100).optional(),
  default_discount: z.number().min(0).max(100).optional(),
  decimal_precision: z.number().int().min(0).max(6).optional(),
});

export const getAccountingSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => IdInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const { data: row, error } = await context.supabase
      .from("accounting_settings").select("*")
      .eq("company_id", data.companyId).maybeSingle();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateAccountingSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpdateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, SETTINGS_ROLES);
    const { companyId, ...patch } = data;
    const { data: row, error } = await context.supabase
      .from("accounting_settings")
      .update(patch)
      .eq("company_id", companyId)
      .select().single();
    if (error) throw new Error(error.message);
    return row;
  });
