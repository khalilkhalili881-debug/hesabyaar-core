import { createFileRoute } from "@tanstack/react-router";
import { TradeDocEditor } from "@/components/trade/TradeDocEditor";
export const Route = createFileRoute("/_authenticated/trade/purchase-orders/new")({
  component: () => <TradeDocEditor docType="purchase_order" />,
});
