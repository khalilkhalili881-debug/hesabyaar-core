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

// =============== Phase 2 — analytics / drill-through ===============

export type MonthlyTrendRow = {
  period_month: string;
  revenue: number; cogs: number; opex: number;
  other_income: number; other_expense: number;
  net_profit: number;
  cash_in: number; cash_out: number; cash_net: number;
};
export const monthlyTrend = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => DateRange.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase.rpc("fin_monthly_trend", {
      _company: data.companyId, _from: data.from, _to: data.to, _branch: data.branchId ?? undefined,
    });
    if (error) throw new Error(error.message);
    return (rows ?? []) as MonthlyTrendRow[];
  });

const AgingInput = z.object({
  companyId: z.string().uuid(),
  entity: z.enum(["receivable", "payable"]),
  asOf: z.string().min(10),
  branchId: z.string().uuid().optional().nullable(),
});
export type AgingRow = {
  partner_id: string; partner_name: string;
  current_bucket: number; d_30: number; d_60: number; d_90: number; over_90: number;
  total: number;
};
export const aging = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => AgingInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase.rpc("fin_aging", {
      _company: data.companyId, _entity: data.entity, _as_of: data.asOf,
      _branch: data.branchId ?? undefined,
    });
    if (error) throw new Error(error.message);
    return (rows ?? []) as AgingRow[];
  });

const LedgerInput = z.object({
  companyId: z.string().uuid(),
  accountId: z.string().uuid(),
  from: z.string().min(10),
  to: z.string().min(10),
  branchId: z.string().uuid().optional().nullable(),
});
export type LedgerRow = {
  journal_id: string; line_id: string; posting_date: string;
  voucher_type: string; voucher_number: string;
  reference_module: string | null; reference_id: string | null; reference_number: string | null;
  narration: string | null; description: string | null;
  debit: number; credit: number; running_balance: number;
};
export const accountLedger = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => LedgerInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase.rpc("fin_account_ledger", {
      _company: data.companyId, _account: data.accountId,
      _from: data.from, _to: data.to, _branch: data.branchId ?? undefined,
    });
    if (error) throw new Error(error.message);
    return (rows ?? []) as LedgerRow[];
  });

const BudgetActualInput = z.object({
  companyId: z.string().uuid(),
  budgetId: z.string().uuid(),
  branchId: z.string().uuid().optional().nullable(),
});
export type BudgetActualRow = {
  account_id: string; code: string; name: string; account_class: string;
  period_month: string; budget_amount: number; actual_amount: number;
  variance: number; variance_pct: number | null;
};
export const budgetVsActual = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => BudgetActualInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase.rpc("fin_budget_vs_actual", {
      _company: data.companyId, _budget: data.budgetId, _branch: data.branchId ?? undefined,
    });
    if (error) throw new Error(error.message);
    return (rows ?? []) as BudgetActualRow[];
  });

const ForecastActualInput = z.object({
  companyId: z.string().uuid(),
  forecastId: z.string().uuid(),
  branchId: z.string().uuid().optional().nullable(),
});
export type ForecastActualRow = {
  account_id: string; code: string; name: string; account_class: string;
  period_month: string; forecast_amount: number; actual_amount: number;
  variance: number; variance_pct: number | null;
};
export const forecastVsActual = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ForecastActualInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase.rpc("fin_forecast_vs_actual", {
      _company: data.companyId, _forecast: data.forecastId, _branch: data.branchId ?? undefined,
    });
    if (error) throw new Error(error.message);
    return (rows ?? []) as ForecastActualRow[];
  });

const CompanyOnly = z.object({ companyId: z.string().uuid() });
export const listBudgets = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CompanyOnly.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase
      .from("budgets")
      .select("id,name,code,start_date,end_date,currency_code,status,branch_id,fiscal_year_id")
      .eq("company_id", data.companyId)
      .is("deleted_at", null)
      .order("start_date", { ascending: false });
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const listForecasts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CompanyOnly.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase
      .from("forecasts")
      .select("id,name,code,start_date,end_date,currency_code,status,scenario,branch_id,fiscal_year_id")
      .eq("company_id", data.companyId)
      .is("deleted_at", null)
      .order("start_date", { ascending: false });
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const listPostingAccounts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CompanyOnly.parse(d))
  .handler(async ({ data, context }) => {
    await assertRead(context, data.companyId);
    const { data: rows, error } = await context.supabase
      .from("chart_of_accounts")
      .select("id,code,name,account_class,normal_balance")
      .eq("company_id", data.companyId)
      .eq("is_group", false)
      .is("deleted_at", null)
      .order("code");
    if (error) throw new Error(error.message);
    return (rows ?? []) as Array<{ id: string; code: string; name: string; account_class: string; normal_balance: string }>;
  });
