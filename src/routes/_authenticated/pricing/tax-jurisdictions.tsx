import { createFileRoute } from "@tanstack/react-router";
import { MasterDataPage } from "@/components/master-data/MasterDataPage";
import { useMasterConfig } from "@/lib/master-data/configs";
export const Route = createFileRoute("/_authenticated/pricing/tax-jurisdictions")({ component: Page });
function Page() {
  const cfg = useMasterConfig("tax_jurisdictions");
  if (!cfg) return null;
  return <MasterDataPage config={cfg} />;
}
