import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const PARTNER_TYPES = [
  { value: "customer", label: "Customer" },
  { value: "supplier", label: "Supplier" },
  { value: "customer_supplier", label: "Customer & Supplier" },
  { value: "employee", label: "Employee" },
  { value: "transport", label: "Transport Company" },
  { value: "agent", label: "Agent" },
  { value: "distributor", label: "Distributor" },
  { value: "manufacturer", label: "Manufacturer" },
  { value: "vendor", label: "Vendor" },
  { value: "service_provider", label: "Service Provider" },
  { value: "government", label: "Government" },
  { value: "ngo", label: "NGO" },
  { value: "other", label: "Other" },
];

export const PARTNER_STATUSES = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "blocked", label: "Blocked" },
  { value: "vip", label: "VIP" },
];

export const ADDRESS_KINDS = [
  { value: "billing", label: "Billing" },
  { value: "shipping", label: "Shipping" },
  { value: "office", label: "Office" },
  { value: "warehouse", label: "Warehouse" },
  { value: "factory", label: "Factory" },
  { value: "custom", label: "Custom" },
];

export const CONTACT_ROLES = [
  { value: "owner", label: "Owner" },
  { value: "manager", label: "Manager" },
  { value: "sales", label: "Sales" },
  { value: "accounts", label: "Accounts" },
  { value: "warehouse", label: "Warehouse" },
  { value: "support", label: "Support" },
  { value: "other", label: "Other" },
];

export const ACTIVITY_KINDS = [
  { value: "call", label: "Phone Call" },
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "meeting", label: "Meeting" },
  { value: "note", label: "Note" },
  { value: "task", label: "Task" },
  { value: "other", label: "Other" },
];

export function usePartnerCategoryOptions(companyId: string | null) {
  return useQuery({
    queryKey: ["opts-partner-categories", companyId], enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase.from("partner_categories")
        .select("id, name").eq("company_id", companyId!).is("deleted_at", null).order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function usePartnerGroupOptions(companyId: string | null) {
  return useQuery({
    queryKey: ["opts-partner-groups", companyId], enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase.from("partner_groups")
        .select("id, name").eq("company_id", companyId!).is("deleted_at", null).order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useCountryOptions() {
  return useQuery({
    queryKey: ["opts-countries"],
    queryFn: async () => {
      const { data, error } = await supabase.from("countries").select("id, name, code").order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
}
