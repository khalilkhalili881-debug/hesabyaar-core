import { createFileRoute } from "@tanstack/react-router";
import { MasterDataPage } from "@/components/master-data/MasterDataPage";
import { useMasterConfig } from "@/lib/master-data/configs";
export const Route = createFileRoute("/_authenticated/pricing/tax-exemptions")({ component: Page });
function Page() {
  const cfg = useMasterConfig("tax_exemptions");
  if (!cfg) return null;
  return <MasterDataPage config={cfg} />;
}
