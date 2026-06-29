import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, SETTINGS_ROLES } from "./_helpers";
import { VOUCHER_TYPES } from "./voucher-series.functions";

const ListInput = z.object({ companyId: z.string().uuid() });
const CreateInput = z.object({
  companyId: z.string().uuid(),
  code: z.string().trim().min(1).max(40).regex(/^[A-Z0-9_]+$/, "Use UPPER_SNAKE_CASE"),
  name: z.string().trim().min(1).max(120),
  voucher_type: z.enum(VOUCHER_TYPES),
  debit_account_id: z.string().uuid().nullable().optional(),
  credit_account_id: z.string().uuid().nullable().optional(),
  description: z.string().max(500).nullable().optional(),
  is_active: z.boolean().optional().default(true),
});
const UpdateInput = CreateInput.partial({
  code: true, name: true, voucher_type: true, debit_account_id: true, credit_account_id: true,
  description: true, is_active: true,
}).extend({ id: z.string().uuid(), companyId: z.string().uuid() });
const IdInput = z.object({ id: z.string().uuid(), companyId: z.string().uuid() });

export const listPostingRules = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ListInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const { data: rows, error } = await context.supabase
      .from("posting_rules").select("*")
      .eq("company_id", data.companyId).is("deleted_at", null)
      .order("voucher_type").order("code");
    if (error) throw new Error(error.message);
    return rows;
  });

export const createPostingRule = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CreateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, SETTINGS_ROLES);
    const { companyId, ...rest } = data;
    const { data: row, error } = await context.supabase
      .from("posting_rules")
      .insert({ ...rest, company_id: companyId, created_by: context.userId })
      .select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updatePostingRule = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpdateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, SETTINGS_ROLES);
    const { id, companyId, ...patch } = data;
    const { data: row, error } = await context.supabase
      .from("posting_rules").update(patch)
      .eq("id", id).eq("company_id", companyId).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const archivePostingRule = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => IdInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, SETTINGS_ROLES);
    const { error } = await context.supabase
      .from("posting_rules").update({ deleted_at: new Date().toISOString() })
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
