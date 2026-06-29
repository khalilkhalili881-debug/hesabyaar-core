import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, WRITE_ROLES } from "./_helpers";

export const VOUCHER_TYPES = [
  "general_journal","cash_receipt","cash_payment","bank_receipt","bank_payment",
  "sales","sales_return","purchase","purchase_return","expense","adjustment",
  "transfer","opening_balance","closing_entry","depreciation","payroll","loan","interest",
] as const;
export type VoucherType = (typeof VOUCHER_TYPES)[number];

const VoucherTypeEnum = z.enum(VOUCHER_TYPES);
const ListInput = z.object({ companyId: z.string().uuid() });
const UpsertInput = z.object({
  companyId: z.string().uuid(),
  voucher_type: VoucherTypeEnum,
  prefix: z.string().trim().min(1).max(10),
  padding: z.number().int().min(1).max(12),
  next_number: z.number().int().min(1).optional(),
  is_active: z.boolean().optional(),
});

export const listVoucherSeries = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ListInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const { data: rows, error } = await context.supabase
      .from("voucher_series").select("*")
      .eq("company_id", data.companyId).order("voucher_type");
    if (error) throw new Error(error.message);
    return rows;
  });

export const upsertVoucherSeries = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpsertInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { companyId, ...rest } = data;
    const { data: row, error } = await context.supabase
      .from("voucher_series")
      .upsert(
        { ...rest, company_id: companyId, created_by: context.userId },
        { onConflict: "company_id,voucher_type" },
      )
      .select().single();
    if (error) throw new Error(error.message);
    return row;
  });
