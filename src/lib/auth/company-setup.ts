import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const COMPANY_BUSINESS_TYPES = ["retail", "wholesale", "restaurant", "construction", "manufacturing", "clothing", "pharmacy", "services", "other"] as const;
export const COMPANY_CURRENCIES = ["AFN", "USD", "EUR", "GBP", "SAR", "AED", "PKR", "INR", "TRY", "EGP", "IQD", "IRR"];
export const companySetupSchema = z.object({
  name: z.string().trim().min(1, "Enter your company name.").max(200),
  legal_name: z.string().trim().max(200),
  business_type: z.enum(COMPANY_BUSINESS_TYPES),
  email: z.union([z.literal(""), z.string().trim().email()]),
  phone: z.string().trim().max(50),
  address: z.string().trim().max(1000),
  country: z.string().trim().max(100),
  tax_id: z.string().trim().max(100),
  base_currency_code: z.string().refine((value) => COMPANY_CURRENCIES.includes(value), "Choose a supported currency."),
  fiscal_year_start_month: z.number().int().min(1).max(12),
});
export type CompanySetup = z.infer<typeof companySetupSchema>;

export async function createCompanyFromSetup(input: CompanySetup) {
  const details = companySetupSchema.parse(input);
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) throw new Error("Please sign in again before creating your company.");
  // The existing transaction trigger creates owner membership, main branch,
  // fiscal year, periods, currency and chart of accounts. Do not duplicate it.
  const id = crypto.randomUUID();
  // INSERT ... RETURNING is checked before the AFTER INSERT trigger grants
  // membership, so confirm with a separate owner-readable SELECT after commit.
  const { error } = await supabase.from("companies").insert({
    ...details, id, created_by: auth.user.id,
  });
  if (error) throw new Error(error.message);
  const { data, error: readError } = await supabase.from("companies").select("id, name").eq("id", id).single();
  if (readError) throw new Error("Company was saved but confirmation failed. Reload your company list before creating another company.");
  if (!data) throw new Error("Company creation could not be confirmed. Check your company list before retrying.");
  return data;
}