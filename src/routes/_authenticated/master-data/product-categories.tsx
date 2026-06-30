import { createFileRoute } from "@tanstack/react-router";
import { MasterDataPage } from "@/components/master-data/MasterDataPage";
import { useMasterConfig } from "@/lib/master-data/configs";

export const Route = createFileRoute("/_authenticated/master-data/product-categories")({
  component: Page,
});

function Page() {
  const cfg = useMasterConfig("product_categories");
  if (!cfg) return null;
  return <MasterDataPage config={cfg} />;
}
