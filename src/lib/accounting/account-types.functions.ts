import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Account types are system-defined IFRS classes (read-only).
 * Exposed as a server function for parity with other accounting APIs
 * and to keep a single source of truth shared by clients.
 */
export type AccountTypeInfo = {
  class:
    | "asset" | "current_asset" | "non_current_asset"
    | "liability" | "current_liability" | "long_term_liability"
    | "equity" | "revenue" | "cogs" | "operating_expense"
    | "other_income" | "other_expense" | "tax" | "contra";
  group: "Assets" | "Liabilities" | "Equity" | "Income" | "Expenses" | "Adjustments";
  normal_balance: "debit" | "credit";
  description: string;
};

const TYPES: AccountTypeInfo[] = [
  { class: "asset", group: "Assets", normal_balance: "debit", description: "Resources owned by the business" },
  { class: "current_asset", group: "Assets", normal_balance: "debit", description: "Convertible to cash within 12 months" },
  { class: "non_current_asset", group: "Assets", normal_balance: "debit", description: "Long-term and fixed assets" },
  { class: "liability", group: "Liabilities", normal_balance: "credit", description: "Obligations owed to others" },
  { class: "current_liability", group: "Liabilities", normal_balance: "credit", description: "Due within 12 months" },
  { class: "long_term_liability", group: "Liabilities", normal_balance: "credit", description: "Due beyond 12 months" },
  { class: "equity", group: "Equity", normal_balance: "credit", description: "Owner's stake in the business" },
  { class: "revenue", group: "Income", normal_balance: "credit", description: "Income from primary activities" },
  { class: "cogs", group: "Expenses", normal_balance: "debit", description: "Cost of goods sold" },
  { class: "operating_expense", group: "Expenses", normal_balance: "debit", description: "Day-to-day operating costs" },
  { class: "other_income", group: "Income", normal_balance: "credit", description: "Income from non-primary activities" },
  { class: "other_expense", group: "Expenses", normal_balance: "debit", description: "Non-operating expenses" },
  { class: "tax", group: "Liabilities", normal_balance: "credit", description: "Tax payable accounts" },
  { class: "contra", group: "Adjustments", normal_balance: "debit", description: "Reductions to other accounts" },
];

export const listAccountTypes = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => TYPES);
