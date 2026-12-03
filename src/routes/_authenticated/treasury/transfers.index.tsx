import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TreasuryTxnListPage } from "@/components/treasury/TreasuryTxnListPage";
export const Route = createFileRoute("/_authenticated/treasury/transfers/")({
  head: () => pageHead("Treasury \u00b7 Transfers | eKhata", "Treasury \u00b7 Transfers in eKhata: manage your business finances and daily operations."),

  component: () => <TreasuryTxnListPage kind="transfer" />,
});
