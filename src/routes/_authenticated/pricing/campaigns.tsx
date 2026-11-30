import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { MasterDataPage } from "@/components/master-data/MasterDataPage";
import { useMasterConfig } from "@/lib/master-data/configs";
export const Route = createFileRoute("/_authenticated/pricing/campaigns")({
  head: () => pageHead("Pricing \u00b7 Campaigns | eKhata", "Pricing \u00b7 Campaigns in eKhata: manage your business finances and daily operations."),
 component: Page });
function Page() {
  const cfg = useMasterConfig("discount_campaigns");
  if (!cfg) return null;
  return <MasterDataPage config={cfg} />;
}
