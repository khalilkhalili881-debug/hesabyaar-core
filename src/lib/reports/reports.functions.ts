import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCompanyRole, READ_ROLES } from "@/lib/accounting/_helpers";

const DateRange = z.object({
  companyId: z.string().uuid(),
  from: z.string().min(10),
  to: z.string().min(10),
  branchId: z.string().uuid().optional().nullable(),
});
const AsOf = z.object({
  companyId: z.string().uuid(),
  asOf: z.string().min(10),
  branchId: z.string().uuid().optional().nullable(),
});

export type KpiSnapshot = {
  from: string; to: string;
  revenue: number; cogs: number;
  gross_profit: number; gross_margin_pct: number;
  operating_expenses: number; operating_profit: number;
  other_income: number; other_expenses: number;
  net_profit: number; net_margin_pct: number;
  accounts_receivable: number; accounts_payable: number;
  cash_position: number; bank_position: number;
  inventory_value: number;
  current_assets: number; current_liabilities: number;
  working_capital: number;
  current_ratio: number | null; quick_ratio: number | null;
};

async function assertRead(context: { supabase: any; userId: string }, companyId: string) {
  await assertCompanyRole(context.supabase, context.userId, companyId, READ_ROLES);
}

export const kpiSnapshot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => DateRange.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase.rpc("fin_kpi_snapshot", {
      _company: data.companyId, _from: data.from, _to: data.to, _branch: data.branchId ?? undefined,
    });
    if (error) throw new Error(error.message);
    return rows as unknown as KpiSnapshot;
  });

export const pnl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => DateRange.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase.rpc("fin_pnl", {
      _company: data.companyId, _from: data.from, _to: data.to, _branch: data.branchId ?? undefined,
    });
    if (error) throw new Error(error.message);
    return (rows ?? []) as Array<{
      section: string; account_id: string; code: string; name: string; amount: number;
    }>;
  });

export const balanceSheet = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => AsOf.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase.rpc("fin_balance_sheet", {
      _company: data.companyId, _as_of: data.asOf, _branch: data.branchId ?? undefined,
    });
    if (error) throw new Error(error.message);
    return (rows ?? []) as Array<{
      section: string; account_id: string; code: string; name: string; balance: number;
    }>;
  });

export const trialBalance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => DateRange.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase.rpc("fin_trial_balance", {
      _company: data.companyId, _from: data.from, _to: data.to, _branch: data.branchId ?? undefined,
    });
    if (error) throw new Error(error.message);
    return (rows ?? []) as Array<{
      account_id: string; code: string; name: string;
      account_class: string; normal_balance: string;
      debit: number; credit: number; balance: number;
    }>;
  });

export const cashFlowSummary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => DateRange.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase.rpc("fin_cash_flow_summary", {
      _company: data.companyId, _from: data.from, _to: data.to, _branch: data.branchId ?? undefined,
    });
    if (error) throw new Error(error.message);
    const row = Array.isArray(rows) ? rows[0] : rows;
    return (row ?? { inflow: 0, outflow: 0, net: 0 }) as {
      inflow: number; outflow: number; net: number;
    };
  });

const TopNInput = DateRange.extend({
  entity: z.enum(["customer", "supplier", "product", "expense"]),
  limit: z.number().int().min(1).max(50).default(10),
});
export const topN = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => TopNInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase.rpc("fin_top_n", {
      _company: data.companyId,
      _entity: data.entity,
      _from: data.from, _to: data.to,
      _limit: data.limit, _branch: data.branchId ?? undefined,
    });
    if (error) throw new Error(error.message);
    return (rows ?? []) as Array<{ id: string; label: string; amount: number }>;
  });
