import type { BrandingConfig } from "./index";

export interface CompanyIdentity {
  id: string;
  name: string;
  legal_name: string | null;
  tax_id: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website?: string | null;
  logoDataUrl: string;
}

export function withCompanyIdentity(config: BrandingConfig, company: CompanyIdentity): BrandingConfig {
  return { ...config, companyName: company.name, legalName: company.legal_name ?? "",
    taxId: company.tax_id ?? "", address: company.address ?? "", phone: company.phone ?? "",
    email: company.email ?? "", website: company.website ?? "", logoDataUrl: company.logoDataUrl };
}

// Browser-only bridge for the existing synchronous export API. Never stores
// company data in a worker global or reuses one company's identity for another.
const identities = new Map<string, CompanyIdentity>();
export function clearCompanyIdentities() { identities.clear(); }
export function rememberCompanyIdentity(company: CompanyIdentity) {
  if (typeof window !== "undefined") identities.set(company.id, company);
}
export function currentCompanyIdentity(): CompanyIdentity | undefined {
  if (typeof window === "undefined") return undefined;
  const id = localStorage.getItem("hy_active_company");
  return id ? identities.get(id) : undefined;
}