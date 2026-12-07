import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { companySetupSchema, type CompanySetup } from "@/lib/auth/company-setup";
import { z } from "zod";

export const LOGO_BUCKET = "company-logos";
export const companyProfileSchema = companySetupSchema.extend({
  website: z.string().trim().max(500).refine((v) => !v || /^https?:\/\//i.test(v), "Enter a website starting with https:// or http://."),
  registration_number: z.string().trim().max(100),
});
export type CompanyProfileInput = z.infer<typeof companyProfileSchema>;
export const emptyCompanyDetails: CompanySetup = {
  name: "", legal_name: "", business_type: "services", email: "", phone: "",
  address: "", country: "", tax_id: "", base_currency_code: "USD", fiscal_year_start_month: 1,
};

export function blobDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Logo could not be read."));
    reader.onerror = () => reject(new Error("Logo could not be read."));
    reader.readAsDataURL(blob);
  });
}

export async function fetchCompanyProfile(companyId: string) {
      if (!companyId) throw new Error("Select a company first.");
      const { data, error } = await supabase.from("companies").select("*").eq("id", companyId).single();
      if (error) throw error;
      let logoDataUrl = "";
      let logoError = "";
      if (data.logo_url) {
        if (/^data:image\/(png|jpeg|webp);base64,/.test(data.logo_url)) logoDataUrl = data.logo_url;
        else if (/^https:\/\//.test(data.logo_url)) logoDataUrl = data.logo_url;
        else {
          const result = await supabase.storage.from(LOGO_BUCKET).download(data.logo_url);
          if (result.error) logoError = result.error.message;
          else logoDataUrl = await blobDataUrl(result.data);
        }
      }
      return { ...data, logoDataUrl, logoError };
}

export function useCompanyProfile(companyId: string | null) {
  return useQuery({ queryKey: ["company-profile", companyId], enabled: !!companyId,
    queryFn: () => {
      if (!companyId) throw new Error("Select a company first.");
      return fetchCompanyProfile(companyId);
    },
  });
}

export async function normalizeLogo(file: File): Promise<Blob> {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("Choose a PNG, JPEG or WebP logo.");
  if (file.size > 2 * 1024 * 1024) throw new Error("Logo must be 2 MB or smaller.");
  const image = new Image();
  image.src = await blobDataUrl(file);
  await image.decode();
  const ratio = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Logo could not be processed.");
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Logo could not be processed.")), "image/png"));
}

export async function saveCompanyProfile(companyId: string, input: CompanyProfileInput, file: File | null, removeLogo: boolean) {
  if (!navigator.onLine) throw new Error("Connect to the internet to update your company profile.");
  const parsed = companyProfileSchema.parse(input);
  // Accounting configuration is read-only here: changing it would not safely
  // rebuild existing fiscal periods or convert certified balances.
  const { base_currency_code: _currency, fiscal_year_start_month: _month, ...details } = parsed;
  let uploadedPath: string | null = null;
  if (file) {
    const blob = await normalizeLogo(file);
    uploadedPath = `${companyId}/${crypto.randomUUID()}.png`;
    const result = await supabase.storage.from(LOGO_BUCKET).upload(uploadedPath, blob, { contentType: "image/png" });
    if (result.error) throw result.error;
  }
  const { data, error } = await supabase.from("companies").update({ ...details,
    ...(uploadedPath ? { logo_url: uploadedPath } : removeLogo ? { logo_url: null } : {}),
  }).eq("id", companyId).select("id").single();
  if (error || !data) {
    if (uploadedPath) await supabase.storage.from(LOGO_BUCKET).remove([uploadedPath]);
    throw error ?? new Error("Company profile was not saved.");
  }
  return data;
}