import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TreasuryTxnListPage } from "@/components/treasury/TreasuryTxnListPage";
export const Route = createFileRoute("/_authenticated/treasury/receipts/")({
  head: () => pageHead("Treasury \u00b7 Receipts | eKhata", "Treasury \u00b7 Receipts in eKhata: manage your business finances and daily operations."),

  component: () => <TreasuryTxnListPage kind="receipt" />,
});
