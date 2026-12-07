import { useEffect, useState } from "react";
import { loadBranding, type BrandingConfig } from "./index";
import { useActiveCompany } from "@/lib/active-company";
import { useCompanyProfile } from "@/lib/company/profile";
import { rememberCompanyIdentity, withCompanyIdentity } from "./company-identity";

/**
 * Subscribe to the current branding config. Updates live when the
 * Report Designer publishes changes (via the "hy:branding:changed" event).
 */
export function useBranding(): BrandingConfig {
  const { companyId } = useActiveCompany();
  const { data: company, isFetching } = useCompanyProfile(companyId);
  const [cfg, setCfg] = useState<BrandingConfig>(() => loadBranding());
  useEffect(() => {
    if (company && !isFetching) rememberCompanyIdentity(company);
    setCfg(loadBranding());
  }, [company, companyId, isFetching]);
  useEffect(() => {
    const refresh = () => setCfg(loadBranding());
    refresh();
    window.addEventListener("hy:branding:changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("hy:branding:changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return company ? withCompanyIdentity(cfg, company) : { ...cfg, companyName: "eKhata", logoDataUrl: "" };
}
