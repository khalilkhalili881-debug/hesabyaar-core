import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, WRITE_ROLES } from "./_helpers";

const ACCOUNT_CLASSES = [
  "asset", "current_asset", "non_current_asset",
  "liability", "current_liability", "long_term_liability",
  "equity", "revenue", "cogs", "operating_expense",
  "other_income", "other_expense", "tax", "contra",
] as const;

const ListInput = z.object({
  companyId: z.string().uuid(),
  includeDeleted: z.boolean().optional().default(false),
});

const CreateInput = z.object({
  companyId: z.string().uuid(),
  code: z.string().trim().min(1).max(32),
  name: z.string().trim().min(1).max(200),
  account_class: z.enum(ACCOUNT_CLASSES),
  normal_balance: z.enum(["debit", "credit"]),
  parent_id: z.string().uuid().nullable().optional(),
  currency_code: z.string().trim().length(3).toUpperCase(),
  description: z.string().max(1000).nullable().optional(),
  is_group: z.boolean().optional().default(false),
  is_active: z.boolean().optional().default(true),
});

const UpdateInput = CreateInput.partial({
  code: true, name: true, account_class: true, normal_balance: true,
  parent_id: true, currency_code: true, description: true, is_group: true, is_active: true,
}).extend({
  id: z.string().uuid(),
  companyId: z.string().uuid(),
});

const IdInput = z.object({ id: z.string().uuid(), companyId: z.string().uuid() });

export const listAccounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ListInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    let q = context.supabase.from("chart_of_accounts").select("*").eq("company_id", data.companyId);
    if (!data.includeDeleted) q = q.is("deleted_at", null);
    const { data: rows, error } = await q.order("code");
    if (error) throw new Error(error.message);
    return rows;
  });

export const createAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CreateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    if (data.parent_id) {
      const { data: parent, error: pe } = await context.supabase
        .from("chart_of_accounts")
        .select("id, company_id, is_group")
        .eq("id", data.parent_id).maybeSingle();
      if (pe) throw new Error(pe.message);
      if (!parent || parent.company_id !== data.companyId) throw new Error("Invalid parent account");
      if (!parent.is_group) throw new Error("Parent must be a group account");
    }
    const { companyId, ...rest } = data;
    const { data: row, error } = await context.supabase
      .from("chart_of_accounts")
      .insert({ ...rest, company_id: companyId, created_by: context.userId })
      .select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpdateInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { id, companyId, ...patch } = data;
    const { data: row, error } = await context.supabase
      .from("chart_of_accounts")
      .update({ ...patch, updated_by: context.userId })
      .eq("id", id).eq("company_id", companyId)
      .select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const archiveAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => IdInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { error } = await context.supabase
      .from("chart_of_accounts")
      .update({ deleted_at: new Date().toISOString(), updated_by: context.userId })
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const restoreAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => IdInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, WRITE_ROLES);
    const { error } = await context.supabase
      .from("chart_of_accounts")
      .update({ deleted_at: null, updated_by: context.userId })
      .eq("id", data.id).eq("company_id", data.companyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const ACCOUNT_TYPES = ACCOUNT_CLASSES;
