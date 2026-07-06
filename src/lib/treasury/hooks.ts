import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useTreasuryAccountOptions(companyId: string | null, activeOnly = true) {
  return useQuery({
    queryKey: ["treasury-account-opts", companyId, activeOnly], enabled: !!companyId,
    queryFn: async () => {
      let q = (supabase as any).from("treasury_accounts")
        .select("id, name, code, account_type, currency_code, is_active")
        .eq("company_id", companyId!).is("deleted_at", null);
      if (activeOnly) q = q.eq("is_active", true);
      const { data, error } = await q.order("account_type").order("name");
      if (error) throw error;
      return (data ?? []) as Array<{
        id: string; name: string; code: string | null;
        account_type: string; currency_code: string; is_active: boolean;
      }>;
    },
  });
}

export function usePartnerOptions(companyId: string | null, type?: "customer" | "supplier") {
  return useQuery({
    queryKey: ["partner-opts", companyId, type ?? "all"], enabled: !!companyId,
    queryFn: async () => {
      let q = (supabase as any).from("business_partners")
        .select("id, display_name, partner_type").eq("company_id", companyId!)
        .is("deleted_at", null).eq("is_active", true);
      if (type === "customer") q = q.in("partner_type", ["customer", "customer_supplier"]);
      if (type === "supplier") q = q.in("partner_type", ["supplier", "customer_supplier"]);
      const { data, error } = await q.order("display_name").limit(500);
      if (error) throw error;
      return (data ?? []) as Array<{ id: string; display_name: string; partner_type: string }>;
    },
  });
}

export function useCurrencyOptions(companyId: string | null) {
  return useQuery({
    queryKey: ["currency-opts", companyId], enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("currencies")
        .select("id, code, name, symbol, is_base, exchange_rate")
        .eq("company_id", companyId!).is("deleted_at", null)
        .order("is_base", { ascending: false }).order("code");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function fmtMoney(n: number | string | null | undefined, digits = 2) {
  return Number(n ?? 0).toLocaleString(undefined, {
    minimumFractionDigits: digits, maximumFractionDigits: digits,
  });
}
