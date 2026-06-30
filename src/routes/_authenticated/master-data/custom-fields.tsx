import { createFileRoute } from "@tanstack/react-router";
import { MasterDataPage } from "@/components/master-data/MasterDataPage";
import { useMasterConfig } from "@/lib/master-data/configs";

export const Route = createFileRoute("/_authenticated/master-data/custom-fields")({
  component: Page,
});

function Page() {
  const cfg = useMasterConfig("custom_field_definitions");
  if (!cfg) return null;
  return <MasterDataPage config={cfg} />;
}
