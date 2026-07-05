import { createFileRoute } from "@tanstack/react-router";
import { TradeDocListPage } from "@/components/trade/TradeDocListPage";
export const Route = createFileRoute("/_authenticated/trade/purchase-orders")({
  component: () => <TradeDocListPage docType="purchase_order" />,
});
