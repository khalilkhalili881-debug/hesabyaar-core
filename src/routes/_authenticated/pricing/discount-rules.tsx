import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { MasterDataPage } from "@/components/master-data/MasterDataPage";
import { useMasterConfig } from "@/lib/master-data/configs";
export const Route = createFileRoute("/_authenticated/pricing/discount-rules")({
  head: () => pageHead("Pricing \u00b7 Discount Rules | eKhata", "Pricing \u00b7 Discount Rules in eKhata: manage your business finances and daily operations."),
 component: Page });
function Page() {
  const cfg = useMasterConfig("discount_rules");
  if (!cfg) return null;
  return <MasterDataPage config={cfg} />;
}
