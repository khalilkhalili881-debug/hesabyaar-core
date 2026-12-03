import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TradeDocListPage } from "@/components/trade/TradeDocListPage";
export const Route = createFileRoute("/_authenticated/trade/delivery-notes/")({
  head: () => pageHead("Sales & Purchasing \u00b7 Delivery Notes | eKhata", "Sales & Purchasing \u00b7 Delivery Notes in eKhata: manage your business finances and daily operations."),

  component: () => <TradeDocListPage docType="delivery_note" />,
});
