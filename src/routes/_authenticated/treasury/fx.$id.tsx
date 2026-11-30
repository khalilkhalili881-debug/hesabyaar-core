import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { TreasuryTxnEditor } from "@/components/treasury/TreasuryTxnEditor";
export const Route = createFileRoute("/_authenticated/treasury/fx/$id")({
  head: () => pageHead("Treasury \u00b7 Currency Exchange \u00b7 Details | eKhata", "Treasury \u00b7 Currency Exchange \u00b7 Details in eKhata: manage your business finances and daily operations."),

  component: () => {
    const { id } = useParams({ from: "/_authenticated/treasury/fx/$id" });
    return <TreasuryTxnEditor kind="fx" id={id} />;
  },
});
