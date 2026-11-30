import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TreasuryTxnEditor } from "@/components/treasury/TreasuryTxnEditor";
export const Route = createFileRoute("/_authenticated/treasury/receipts/new")({
  head: () => pageHead("Treasury \u00b7 Receipts \u00b7 New | eKhata", "Treasury \u00b7 Receipts \u00b7 New in eKhata: manage your business finances and daily operations."),

  component: () => <TreasuryTxnEditor kind="receipt" />,
});
