import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useCategoryOptions(companyId: string | null) {
  return useQuery({
    queryKey: ["opts-categories", companyId], enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase.from("product_categories")
        .select("id, name").eq("company_id", companyId!).is("deleted_at", null).order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
}
export function useBrandOptions(companyId: string | null) {
  return useQuery({
    queryKey: ["opts-brands", companyId], enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase.from("brands")
        .select("id, name").eq("company_id", companyId!).is("deleted_at", null).order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
}
export function useManufacturerOptions(companyId: string | null) {
  return useQuery({
    queryKey: ["opts-manufacturers", companyId], enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase.from("manufacturers")
        .select("id, name").eq("company_id", companyId!).is("deleted_at", null).order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
}
export function useUnitOptions(companyId: string | null) {
  return useQuery({
    queryKey: ["opts-units", companyId], enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase.from("units_of_measure")
        .select("id, name, code").eq("company_id", companyId!).is("deleted_at", null).order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
}
export function useTaxRateOptions(companyId: string | null) {
  return useQuery({
    queryKey: ["opts-tax-rates", companyId], enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase.from("tax_rates")
        .select("id, name, rate").eq("company_id", companyId!).is("deleted_at", null).order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export const PRODUCT_TYPES = [
  { value: "physical", label: "Physical" },
  { value: "service", label: "Service" },
  { value: "digital", label: "Digital" },
  { value: "bundle", label: "Bundle" },
  { value: "composite", label: "Composite" },
  { value: "variable", label: "Variable" },
];
export const PRODUCT_STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "archived", label: "Archived" },
  { value: "discontinued", label: "Discontinued" },
];
export const BARCODE_KINDS = [
  { value: "barcode", label: "Barcode" },
  { value: "qr", label: "QR Code" },
  { value: "internal", label: "Internal Code" },
  { value: "supplier", label: "Supplier Code" },
  { value: "manufacturer", label: "Manufacturer Code" },
  { value: "ean13", label: "EAN-13" },
  { value: "upc", label: "UPC" },
  { value: "isbn", label: "ISBN" },
  { value: "other", label: "Other" },
];
export const RELATION_KINDS = [
  { value: "related", label: "Related" },
  { value: "cross_sell", label: "Cross-sell" },
  { value: "up_sell", label: "Up-sell" },
  { value: "accessory", label: "Accessory" },
  { value: "substitute", label: "Substitute" },
  { value: "required_with", label: "Required with" },
];
