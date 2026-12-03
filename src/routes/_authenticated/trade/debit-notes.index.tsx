import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TradeDocListPage } from "@/components/trade/TradeDocListPage";
export const Route = createFileRoute("/_authenticated/trade/debit-notes/")({
  head: () => pageHead("Sales & Purchasing \u00b7 Debit Notes | eKhata", "Sales & Purchasing \u00b7 Debit Notes in eKhata: manage your business finances and daily operations."),

  component: () => <TradeDocListPage docType="debit_note" />,
});
