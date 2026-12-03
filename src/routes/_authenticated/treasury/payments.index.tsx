import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TreasuryTxnListPage } from "@/components/treasury/TreasuryTxnListPage";
export const Route = createFileRoute("/_authenticated/treasury/payments/")({
  head: () => pageHead("Treasury \u00b7 Payments | eKhata", "Treasury \u00b7 Payments in eKhata: manage your business finances and daily operations."),

  component: () => <TreasuryTxnListPage kind="payment" />,
});
