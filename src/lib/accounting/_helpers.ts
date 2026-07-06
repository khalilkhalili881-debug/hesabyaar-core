import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type AppRole =
  | "owner" | "admin" | "accountant" | "manager" | "viewer"
  | "warehouse_manager" | "inventory_clerk" | "auditor"
  | "finance_manager" | "treasurer" | "cashier";
export type Supa = SupabaseClient<Database>;

export async function assertCompanyRole(
  supabase: Supa,
  userId: string,
  companyId: string,
  allowed: AppRole[],
): Promise<AppRole> {
  const { data, error } = await supabase
    .from("user_company_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("company_id", companyId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden: not a member of this company");
  if (!allowed.includes(data.role as AppRole)) {
    throw new Error(`Forbidden: requires one of ${allowed.join(", ")}`);
  }
  return data.role as AppRole;
}

export const WRITE_ROLES: AppRole[] = ["owner", "admin", "accountant"];
export const SETTINGS_ROLES: AppRole[] = ["owner", "admin"];
export const READ_ROLES: AppRole[] = ["owner", "admin", "accountant", "manager", "viewer", "finance_manager", "treasurer", "cashier", "auditor"];
export const TREASURY_WRITE: AppRole[] = ["owner", "admin", "finance_manager", "treasurer", "cashier", "accountant"];
export const TREASURY_POST: AppRole[] = ["owner", "admin", "finance_manager", "treasurer", "accountant"];
export const TREASURY_ADMIN: AppRole[] = ["owner", "admin", "finance_manager"];
