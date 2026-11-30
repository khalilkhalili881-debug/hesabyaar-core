import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { MasterDataPage } from "@/components/master-data/MasterDataPage";
import { useMasterConfig } from "@/lib/master-data/configs";

export const Route = createFileRoute("/_authenticated/master-data/price-lists")({
  head: () => pageHead("Master Data \u00b7 Price Lists | eKhata", "Master Data \u00b7 Price Lists in eKhata: manage your business finances and daily operations."),

  component: Page,
});

function Page() {
  const cfg = useMasterConfig("price_lists");
  if (!cfg) return null;
  return <MasterDataPage config={cfg} />;
}
