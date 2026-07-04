import { createFileRoute } from "@tanstack/react-router";
import { MasterDataPage } from "@/components/master-data/MasterDataPage";
import { useMasterConfig } from "@/lib/master-data/configs";
export const Route = createFileRoute("/_authenticated/pricing/discount-rules")({ component: Page });
function Page() {
  const cfg = useMasterConfig("discount_rules");
  if (!cfg) return null;
  return <MasterDataPage config={cfg} />;
}
