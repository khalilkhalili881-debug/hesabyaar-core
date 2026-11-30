import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { MasterDataPage } from "@/components/master-data/MasterDataPage";
import { useMasterConfig } from "@/lib/master-data/configs";
export const Route = createFileRoute("/_authenticated/pricing/tax-jurisdictions")({
  head: () => pageHead("Pricing \u00b7 Tax Jurisdictions | eKhata", "Pricing \u00b7 Tax Jurisdictions in eKhata: manage your business finances and daily operations."),
 component: Page });
function Page() {
  const cfg = useMasterConfig("tax_jurisdictions");
  if (!cfg) return null;
  return <MasterDataPage config={cfg} />;
}
