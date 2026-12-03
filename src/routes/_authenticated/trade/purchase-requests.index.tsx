import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TradeDocListPage } from "@/components/trade/TradeDocListPage";
export const Route = createFileRoute("/_authenticated/trade/purchase-requests/")({
  head: () => pageHead("Sales & Purchasing \u00b7 Purchase Requests | eKhata", "Sales & Purchasing \u00b7 Purchase Requests in eKhata: manage your business finances and daily operations."),

  component: () => <TradeDocListPage docType="purchase_request" />,
});
