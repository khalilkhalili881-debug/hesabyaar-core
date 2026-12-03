import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { TradeDocListPage } from "@/components/trade/TradeDocListPage";
export const Route = createFileRoute("/_authenticated/trade/sales-orders/")({
  head: () => pageHead("Sales & Purchasing \u00b7 Sales Orders | eKhata", "Sales & Purchasing \u00b7 Sales Orders in eKhata: manage your business finances and daily operations."),

  component: () => <TradeDocListPage docType="sales_order" />,
});
