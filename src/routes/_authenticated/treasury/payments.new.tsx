import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TreasuryTxnEditor } from "@/components/treasury/TreasuryTxnEditor";
export const Route = createFileRoute("/_authenticated/treasury/payments/new")({
  head: () => pageHead("Treasury \u00b7 Payments \u00b7 New | eKhata", "Treasury \u00b7 Payments \u00b7 New in eKhata: manage your business finances and daily operations."),

  component: () => <TreasuryTxnEditor kind="payment" />,
});
