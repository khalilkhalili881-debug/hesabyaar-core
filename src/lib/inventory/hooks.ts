import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useWarehouses(companyId: string | null) {
  return useQuery({
    queryKey: ["warehouses-opts", companyId], enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase.from("warehouses")
        .select("id, name, is_main").eq("company_id", companyId!).is("deleted_at", null)
        .order("is_main", { ascending: false }).order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useProductLookup(companyId: string | null) {
  return useQuery({
    queryKey: ["product-lookup", companyId], enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase.from("products")
        .select("id, name, sku, unit_id, cost_price").eq("company_id", companyId!)
        .is("deleted_at", null).eq("is_active", true).order("name").limit(500);
      if (error) throw error;
      return data ?? [];
    },
  });
}

export const STOCK_TXN_TYPES = [
  { value: "opening", label: "Opening Stock", dir: 1 },
  { value: "purchase_receipt", label: "Purchase Receipt", dir: 1 },
  { value: "purchase_return", label: "Purchase Return", dir: -1 },
  { value: "sales_issue", label: "Sales Issue", dir: -1 },
  { value: "sales_return", label: "Sales Return", dir: 1 },
  { value: "transfer_out", label: "Stock Transfer", dir: 0 },
  { value: "adjustment", label: "Stock Adjustment", dir: 1 },
  { value: "damaged", label: "Damaged", dir: -1 },
  { value: "lost", label: "Lost", dir: -1 },
  { value: "expired", label: "Expired", dir: -1 },
  { value: "production_consumption", label: "Production Consumption", dir: -1 },
  { value: "production_output", label: "Production Output", dir: 1 },
] as const;

export const TXN_STATUS_COLOR: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  posted: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100",
  cancelled: "bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-100",
};

export function fmtNumber(n: number | string | null | undefined, digits = 2) {
  const v = Number(n ?? 0);
  return v.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
