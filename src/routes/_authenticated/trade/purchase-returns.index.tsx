import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TradeDocListPage } from "@/components/trade/TradeDocListPage";
export const Route = createFileRoute("/_authenticated/trade/purchase-returns/")({
  head: () => pageHead("Sales & Purchasing \u00b7 Purchase Returns | eKhata", "Sales & Purchasing \u00b7 Purchase Returns in eKhata: manage your business finances and daily operations."),

  component: () => <TradeDocListPage docType="purchase_return" />,
});
