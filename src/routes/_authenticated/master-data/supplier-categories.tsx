import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { MasterDataPage } from "@/components/master-data/MasterDataPage";
import { useMasterConfig } from "@/lib/master-data/configs";

export const Route = createFileRoute("/_authenticated/master-data/supplier-categories")({
  head: () => pageHead("Master Data \u00b7 Supplier Categories | eKhata", "Master Data \u00b7 Supplier Categories in eKhata: manage your business finances and daily operations."),

  component: Page,
});

function Page() {
  const cfg = useMasterConfig("supplier_categories");
  if (!cfg) return null;
  return <MasterDataPage config={cfg} />;
}
