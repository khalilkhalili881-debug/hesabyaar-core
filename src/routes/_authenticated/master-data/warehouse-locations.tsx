import { createFileRoute } from "@tanstack/react-router";
import { MasterDataPage } from "@/components/master-data/MasterDataPage";
import { useMasterConfig } from "@/lib/master-data/configs";

export const Route = createFileRoute("/_authenticated/master-data/warehouse-locations")({
  component: Page,
});

function Page() {
  const cfg = useMasterConfig("warehouse_locations");
  if (!cfg) return null;
  return <MasterDataPage config={cfg} />;
}
