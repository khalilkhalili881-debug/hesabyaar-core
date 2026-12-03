import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TreasuryTxnListPage } from "@/components/treasury/TreasuryTxnListPage";
export const Route = createFileRoute("/_authenticated/treasury/fx/")({
  head: () => pageHead("Treasury \u00b7 Currency Exchange | eKhata", "Treasury \u00b7 Currency Exchange in eKhata: manage your business finances and daily operations."),

  component: () => <TreasuryTxnListPage kind="fx" />,
});
