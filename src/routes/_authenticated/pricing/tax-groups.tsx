import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { MasterDataPage } from "@/components/master-data/MasterDataPage";
import { useMasterConfig } from "@/lib/master-data/configs";
export const Route = createFileRoute("/_authenticated/pricing/tax-groups")({
  head: () => pageHead("Pricing \u00b7 Tax Groups | eKhata", "Pricing \u00b7 Tax Groups in eKhata: manage your business finances and daily operations."),
 component: Page });
function Page() {
  const cfg = useMasterConfig("tax_groups");
  if (!cfg) return null;
  return <MasterDataPage config={cfg} />;
}
