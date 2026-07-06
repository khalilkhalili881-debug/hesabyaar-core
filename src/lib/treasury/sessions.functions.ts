import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES, TREASURY_WRITE } from "@/lib/accounting/_helpers";

export const listCashSessions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(), status: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, READ_ROLES);
    const sb = context.supabase as any;
    let q = sb.from("cash_sessions").select("*, treasury_accounts(name)")
      .eq("company_id", data.companyId).order("opened_at", { ascending: false });
    if (data.status) q = q.eq("status", data.status);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const openCashSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    account_id: z.string().uuid(),
    opening_amount: z.number().min(0),
    branch_id: z.string().uuid().nullish(),
    notes: z.string().nullish(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TREASURY_WRITE);
    const sb = context.supabase as any;
    const { data: open } = await sb.from("cash_sessions")
      .select("id").eq("company_id", data.companyId)
      .eq("account_id", data.account_id).eq("status", "open").maybeSingle();
    if (open) throw new Error("This cash account already has an open session");
    const { data: row, error } = await sb.from("cash_sessions").insert({
      company_id: data.companyId, account_id: data.account_id,
      opening_amount: data.opening_amount, branch_id: data.branch_id ?? null,
      opened_by: context.userId, notes: data.notes ?? null,
    }).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const closeCashSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    companyId: z.string().uuid(),
    id: z.string().uuid(),
    closing_amount: z.number().min(0),
    counted_amount: z.number().min(0),
    notes: z.string().nullish(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertCompanyRole(context.supabase, context.userId, data.companyId, TREASURY_WRITE);
    const sb = context.supabase as any;
    const variance = Number((data.counted_amount - data.closing_amount).toFixed(4));
    const { data: row, error } = await sb.from("cash_sessions").update({
      closing_amount: data.closing_amount,
      counted_amount: data.counted_amount,
      variance,
      status: "closed",
      closed_at: new Date().toISOString(),
      closed_by: context.userId,
      notes: data.notes ?? null,
    }).eq("id", data.id).eq("company_id", data.companyId).eq("status", "open").select().single();
    if (error) throw new Error(error.message);
    return row;
  });
